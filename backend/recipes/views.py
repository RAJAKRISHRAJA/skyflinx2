from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Count

from .models import Category, Tag, Recipe, SavedRecipe, Comment
from .serializers import (
    CategorySerializer, TagSerializer, RecipeListSerializer,
    RecipeDetailSerializer, RecipeWriteSerializer, CommentSerializer,
)
from .filters import RecipeFilter
from .permissions import IsOwnerOrReadOnly


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None


class TagViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Tag.objects.all()
    serializer_class = TagSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None


class RecipeViewSet(viewsets.ModelViewSet):
    queryset = Recipe.objects.select_related('author', 'author__profile', 'category').prefetch_related('tags', 'saves', 'comments__author')
    permission_classes = [permissions.IsAuthenticatedOrReadOnly, IsOwnerOrReadOnly]
    filterset_class = RecipeFilter
    search_fields = ['title', 'description', 'ingredients', 'tags__name']
    ordering_fields = ['created_at', 'cook_time_minutes']
    lookup_field = 'slug'

    def get_serializer_class(self):
        if self.action == 'list':
            return RecipeListSerializer
        if self.action in ('create', 'update', 'partial_update'):
            return RecipeWriteSerializer
        return RecipeDetailSerializer

    def get_serializer_context(self):
        return {'request': self.request}

    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def mine(self, request):
        qs = self.get_queryset().filter(author=request.user)
        page = self.paginate_queryset(qs)
        serializer = RecipeListSerializer(page, many=True, context={'request': request})
        return self.get_paginated_response(serializer.data)

    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def saved(self, request):
        qs = self.get_queryset().filter(saves__user=request.user)
        page = self.paginate_queryset(qs)
        serializer = RecipeListSerializer(page, many=True, context={'request': request})
        return self.get_paginated_response(serializer.data)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def save(self, request, slug=None):
        recipe = self.get_object()
        obj, created = SavedRecipe.objects.get_or_create(user=request.user, recipe=recipe)
        if not created:
            obj.delete()
            return Response({'saved': False, 'save_count': recipe.saves.count()})
        return Response({'saved': True, 'save_count': recipe.saves.count()}, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['get', 'post'], permission_classes=[permissions.IsAuthenticatedOrReadOnly])
    def comments(self, request, slug=None):
        recipe = self.get_object()
        if request.method == 'GET':
            serializer = CommentSerializer(recipe.comments.all(), many=True, context={'request': request})
            return Response(serializer.data)
        serializer = CommentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(author=request.user, recipe=recipe)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
