<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Shop\Attribute;
use App\Models\Shop\AttributeValue;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AttributeController extends Controller
{
    public function index(): Response
    {
        $attributes = Attribute::query()
            ->with(['values' => fn ($q) => $q->withCount('products')])
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get()
            ->map(fn (Attribute $attr) => [
                'id' => $attr->id,
                'name' => $attr->name,
                'slug' => $attr->slug,
                'sort_order' => (int) $attr->sort_order,
                'is_filterable' => (bool) $attr->is_filterable,
                'values' => $attr->values->map(fn (AttributeValue $val) => [
                    'id' => $val->id,
                    'attribute_id' => $val->attribute_id,
                    'value' => $val->value,
                    'slug' => $val->slug,
                    'sort_order' => (int) $val->sort_order,
                    'products_count' => (int) ($val->products_count ?? 0),
                ])->values()->all(),
            ])
            ->values();

        return Inertia::render('Admin/Attributes/Index', [
            'attributes' => $attributes,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', Rule::unique('attributes', 'slug')],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_filterable' => ['nullable', 'boolean'],
        ]);

        $slug = $this->resolveAttributeSlug($validated['slug'] ?? null, $validated['name']);

        Attribute::create([
            'name' => $validated['name'],
            'slug' => $slug,
            'sort_order' => max(0, (int) ($validated['sort_order'] ?? 0)),
            'is_filterable' => (bool) ($validated['is_filterable'] ?? true),
        ]);

        return redirect()->back()->with('success', 'Атрибут створено');
    }

    public function update(Request $request, Attribute $attribute): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', Rule::unique('attributes', 'slug')->ignore($attribute->id)],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_filterable' => ['nullable', 'boolean'],
        ]);

        $slug = $this->resolveAttributeSlug($validated['slug'] ?? null, $validated['name'], $attribute->id);

        $attribute->update([
            'name' => $validated['name'],
            'slug' => $slug,
            'sort_order' => max(0, (int) ($validated['sort_order'] ?? 0)),
            'is_filterable' => (bool) ($validated['is_filterable'] ?? true),
        ]);

        return redirect()->back()->with('success', 'Атрибут оновлено');
    }

    public function destroy(Attribute $attribute): RedirectResponse
    {
        $attribute->delete();

        return redirect()->back()->with('success', 'Атрибут видалено');
    }

    public function storeValue(Request $request, Attribute $attribute): RedirectResponse
    {
        $validated = $request->validate([
            'value' => ['required', 'string', 'max:255'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ]);

        $baseSlug = Str::slug($validated['value']) ?: 'value';
        $slug = $baseSlug;
        $counter = 2;

        while (
            AttributeValue::query()
                ->where('attribute_id', $attribute->id)
                ->where('slug', $slug)
                ->exists()
        ) {
            $slug = "{$baseSlug}-{$counter}";
            $counter++;
        }

        AttributeValue::create([
            'attribute_id' => $attribute->id,
            'value' => trim($validated['value']),
            'slug' => $slug,
            'sort_order' => max(0, (int) ($validated['sort_order'] ?? 0)),
        ]);

        return redirect()->back()->with('success', 'Значення атрибута додано');
    }

    public function destroyValue(AttributeValue $attributeValue): RedirectResponse
    {
        $attributeValue->delete();

        return redirect()->back()->with('success', 'Значення атрибута видалено');
    }

    private function resolveAttributeSlug(?string $rawSlug, string $name, ?int $ignoreId = null): string
    {
        $base = Str::slug($rawSlug ?: $name) ?: 'attribute';
        $slug = $base;
        $counter = 2;

        while (
            Attribute::query()
                ->where('slug', $slug)
                ->when($ignoreId !== null, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = "{$base}-{$counter}";
            $counter++;
        }

        return $slug;
    }
}