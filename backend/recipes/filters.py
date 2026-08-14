import django_filters
from .models import Recipe


class RecipeFilter(django_filters.FilterSet):
    category = django_filters.CharFilter(field_name='category__slug')
    tag = django_filters.CharFilter(field_name='tags__slug')
    difficulty = django_filters.CharFilter(field_name='difficulty')
    max_time = django_filters.NumberFilter(field_name='cook_time_minutes', lookup_expr='lte')
    author = django_filters.CharFilter(field_name='author__username')

    class Meta:
        model = Recipe
        fields = ['category', 'tag', 'difficulty', 'max_time', 'author']
