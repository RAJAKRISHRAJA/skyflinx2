import io
import random

from django.contrib.auth.models import User
from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand
from PIL import Image, ImageDraw

from accounts.models import Profile
from recipes.models import Category, Tag, Recipe

CATEGORIES = ['Breakfast', 'Dinner', 'Desserts', 'Vegan', 'Baking', 'Soups']
TAGS = ['quick', 'comfort-food', 'healthy', 'one-pot', 'gluten-free', 'family', 'spicy', 'meal-prep']

RECIPES = [
    ('Golden Morning Pancakes', 'Breakfast', ['quick', 'family'], 20, 4, 'easy'),
    ('Slow-Roasted Tomato Pasta', 'Dinner', ['comfort-food', 'family'], 55, 4, 'medium'),
    ('Charred Corn & Black Bean Salad', 'Vegan', ['healthy', 'quick'], 15, 2, 'easy'),
    ('Brown Butter Chocolate Chip Cookies', 'Desserts', ['baking', 'family'], 35, 24, 'medium'),
    ('Ginger Miso Ramen', 'Soups', ['comfort-food', 'spicy'], 40, 2, 'medium'),
    ('Rustic Sourdough Loaf', 'Baking', ['meal-prep'], 240, 1, 'hard'),
    ('Lemon Herb Roast Chicken', 'Dinner', ['family', 'meal-prep'], 75, 4, 'medium'),
    ('Coconut Chia Pudding', 'Breakfast', ['healthy', 'quick', 'gluten-free'], 10, 2, 'easy'),
    ('Smoky Chickpea Tacos', 'Vegan', ['quick', 'spicy'], 25, 3, 'easy'),
    ('Dark Chocolate Lava Cake', 'Desserts', ['baking'], 30, 2, 'medium'),
    ('Hearty Lentil & Kale Soup', 'Soups', ['healthy', 'one-pot', 'meal-prep'], 45, 6, 'easy'),
    ('Honey Garlic Salmon', 'Dinner', ['healthy', 'quick', 'gluten-free'], 20, 2, 'easy'),
]

PALETTE = ['#C1592B', '#D9A441', '#2B3D2F', '#7A8B6F', '#8C4A2F', '#E7B25C']


def make_placeholder_image(seed_text, size=(900, 1200)):
    color = PALETTE[hash(seed_text) % len(PALETTE)]
    img = Image.new('RGB', size, color)
    draw = ImageDraw.Draw(img)
    # simple abstract bands for a bit of texture
    band_color = tuple(min(255, c + 25) for c in Image.new('RGB', (1, 1), color).getpixel((0, 0)))
    for i in range(0, size[1], 80):
        draw.rectangle([0, i, size[0], i + 4], fill=band_color)
    buf = io.BytesIO()
    img.save(buf, format='JPEG', quality=85)
    return ContentFile(buf.getvalue(), name=f'{seed_text[:20].replace(" ", "_").lower()}.jpg')


class Command(BaseCommand):
    help = 'Seed the database with a demo user, categories, tags, and recipes.'

    def handle(self, *args, **options):
        user, created = User.objects.get_or_create(username='chef_demo', defaults={'email': 'chef@example.com'})
        if created:
            user.set_password('demopass123')
            user.save()
            Profile.objects.create(user=user, display_name='Chef Demo', bio='Home cook sharing weeknight favorites.')
            self.stdout.write(self.style.SUCCESS('Created demo user chef_demo / demopass123'))

        cats = {}
        for name in CATEGORIES:
            cat, _ = Category.objects.get_or_create(name=name)
            cats[name] = cat

        tags = {}
        for name in TAGS:
            tag, _ = Tag.objects.get_or_create(name=name)
            tags[name] = tag

        created_count = 0
        for title, cat_name, tag_names, cook_time, servings, difficulty in RECIPES:
            if Recipe.objects.filter(title=title).exists():
                continue
            recipe = Recipe(
                author=user,
                title=title,
                description=f'A {difficulty} {cat_name.lower()} favorite, ready in about {cook_time} minutes.',
                ingredients='\n'.join([
                    '2 cups all-purpose flour', '1 tsp salt', '3 tbsp olive oil',
                    '1 clove garlic, minced', '1 cup stock', 'Fresh herbs, to taste',
                ]),
                instructions='\n'.join([
                    'Prep all ingredients and preheat as needed.',
                    'Combine base ingredients in a large bowl or pot.',
                    'Cook over medium heat, stirring occasionally.',
                    'Adjust seasoning to taste.',
                    'Plate and serve warm.',
                ]),
                category=cats[cat_name],
                cook_time_minutes=cook_time,
                servings=servings,
                difficulty=difficulty,
            )
            recipe.image.save(f'{title}.jpg', make_placeholder_image(title), save=False)
            recipe.save()
            recipe.tags.set([tags[t] for t in tag_names])
            created_count += 1

        self.stdout.write(self.style.SUCCESS(f'Seeded {created_count} recipes, {len(cats)} categories, {len(tags)} tags.'))
