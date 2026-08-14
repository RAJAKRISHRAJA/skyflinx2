from django.contrib.auth.models import User
from rest_framework import serializers
from .models import Category, Tag, Recipe, SavedRecipe, Comment


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name', 'slug']


class TagSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tag
        fields = ['id', 'name', 'slug']


class AuthorSerializer(serializers.ModelSerializer):
    display_name = serializers.SerializerMethodField()
    avatar = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'display_name', 'avatar']

    def get_display_name(self, obj):
        profile = getattr(obj, 'profile', None)
        return (profile.display_name if profile and profile.display_name else obj.username)

    def get_avatar(self, obj):
        profile = getattr(obj, 'profile', None)
        request = self.context.get('request')
        if profile and profile.avatar and request:
            return request.build_absolute_uri(profile.avatar.url)
        return None


class CommentSerializer(serializers.ModelSerializer):
    author = AuthorSerializer(read_only=True)

    class Meta:
        model = Comment
        fields = ['id', 'recipe', 'author', 'body', 'created_at']
        read_only_fields = ['id', 'author', 'created_at']


class RecipeListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for the masonry grid."""
    author = AuthorSerializer(read_only=True)
    category = CategorySerializer(read_only=True)
    tags = TagSerializer(many=True, read_only=True)
    save_count = serializers.IntegerField(source='saves.count', read_only=True)
    is_saved = serializers.SerializerMethodField()

    class Meta:
        model = Recipe
        fields = [
            'id', 'title', 'slug', 'image', 'author', 'category', 'tags',
            'cook_time_minutes', 'servings', 'difficulty', 'save_count',
            'is_saved', 'created_at',
        ]

    def get_is_saved(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.saves.filter(user=request.user).exists()
        return False


class RecipeDetailSerializer(RecipeListSerializer):
    ingredients_list = serializers.ListField(child=serializers.CharField(), read_only=True)
    instructions_list = serializers.ListField(child=serializers.CharField(), read_only=True)
    comments = CommentSerializer(many=True, read_only=True)

    class Meta(RecipeListSerializer.Meta):
        fields = RecipeListSerializer.Meta.fields + [
            'description', 'ingredients', 'instructions',
            'ingredients_list', 'instructions_list', 'comments', 'updated_at',
        ]


class RecipeWriteSerializer(serializers.ModelSerializer):
    """Used for create/update — accepts raw category id, tag names, and an image file."""
    tag_names = serializers.ListField(
        child=serializers.CharField(max_length=40), write_only=True, required=False
    )

    class Meta:
        model = Recipe
        fields = [
            'id', 'title', 'description', 'ingredients', 'instructions', 'image',
            'category', 'tag_names', 'cook_time_minutes', 'servings', 'difficulty',
        ]

    def create(self, validated_data):
        tag_names = validated_data.pop('tag_names', [])
        request = self.context.get('request')
        recipe = Recipe.objects.create(author=request.user, **validated_data)
        self._set_tags(recipe, tag_names)
        return recipe

    def update(self, instance, validated_data):
        tag_names = validated_data.pop('tag_names', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        if tag_names is not None:
            self._set_tags(instance, tag_names)
        return instance

    def _set_tags(self, recipe, tag_names):
        if not tag_names:
            return
        tags = []
        for name in tag_names:
            name = name.strip()
            if not name:
                continue
            tag, _ = Tag.objects.get_or_create(name=name, defaults={'slug': name.lower().replace(' ', '-')})
            tags.append(tag)
        recipe.tags.set(tags)

    def to_representation(self, instance):
        return RecipeDetailSerializer(instance, context=self.context).data
