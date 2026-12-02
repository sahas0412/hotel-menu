/**
 * @file components/admin/MenuItemModal.tsx
 * @description Modal form for adding a new dish or editing an existing dish's
 *              details, price, availability, and food photo (URL or device upload).
 */

"use client";

import { useState, useEffect, ChangeEvent, FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Upload, Link2, Save, ImageIcon } from "lucide-react";
import { DietaryTag, MenuCategory, MenuItem } from "@/types";
import { Button } from "@/components/ui/Button";
import { compressImageFile, cn, FALLBACK_FOOD_IMAGE } from "@/lib/utils";
import { useBranding } from "@/context/BrandingContext";

const ALL_DIETARY_TAGS: DietaryTag[] = [
  "Chef's Special",
  "Signature",
  "Vegetarian",
  "Vegan",
  "Gluten-Free",
  "Dairy-Free",
  "Contains Nuts",
  "Spicy",
];

interface MenuItemModalProps {
  isOpen: boolean;
  item: MenuItem | null; // null = create mode
  categories: MenuCategory[];
  onClose: () => void;
  onSave: (payload: Omit<MenuItem, "id">, existingId?: string) => Promise<void>;
}

export function MenuItemModal({
  isOpen,
  item,
  categories,
  onClose,
  onSave,
}: MenuItemModalProps) {
  const { branding } = useBranding();
  const selectableCategories = categories.filter((c) => c.id !== "all");

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("24");
  const [category, setCategory] = useState(selectableCategories[0]?.id || "starters");
  const [imageUrl, setImageUrl] = useState("");
  const [dietaryTags, setDietaryTags] = useState<DietaryTag[]>([]);
  const [preparationTime, setPreparationTime] = useState("");
  const [calories, setCalories] = useState("");
  const [isAvailable, setIsAvailable] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);

  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    if (item) {
      setName(item.name);
      setDescription(item.description);
      setPrice(String(item.price));
      setCategory(item.category);
      setImageUrl(item.imageUrl);
      setDietaryTags(item.dietaryTags || []);
      setPreparationTime(item.preparationTime ? String(item.preparationTime) : "");
      setCalories(item.calories ? String(item.calories) : "");
      setIsAvailable(item.isAvailable);
      setIsFeatured(item.isFeatured);
    } else {
      setName("");
      setDescription("");
      setPrice("24");
      setCategory(selectableCategories[0]?.id || "starters");
      setImageUrl(FALLBACK_FOOD_IMAGE);
      setDietaryTags([]);
      setPreparationTime("15");
      setCalories("");
      setIsAvailable(true);
      setIsFeatured(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, item]);

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploadingPhoto(true);
    try {
      const compressed = await compressImageFile(file, 900, 0.82);
      setImageUrl(compressed);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to process image.");
    } finally {
      setUploadingPhoto(false);
      e.target.value = "";
    }
  };

  const toggleTag = (tag: DietaryTag) => {
    setDietaryTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const parsedPrice = Number(price);
    if (!name.trim()) {
      setError("Please enter a dish name.");
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setError("Please enter a valid positive price.");
      return;
    }

    setError(null);
    setSaving(true);
    try {
      await onSave(
        {
          name: name.trim(),
          description: description.trim(),
          price: parsedPrice,
          currency: branding.currency || "USD",
          category,
          imageUrl: imageUrl.trim() || FALLBACK_FOOD_IMAGE,
          dietaryTags,
          isAvailable,
          isFeatured,
          preparationTime: preparationTime ? Number(preparationTime) : undefined,
          calories: calories ? Number(calories) : undefined,
        },
        item?.id
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save dish.");
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    "w-full border border-brand-ivory-muted rounded-xl px-3.5 py-2.5 text-sm font-body text-brand-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-brand-gold/40 focus:border-brand-gold transition-all";

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="relative z-10 w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-brand-ivory-muted max-h-[90vh] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-brand-ivory-muted">
              <div>
                <h2 className="font-display text-xl text-brand-charcoal">
                  {item ? `Edit "${item.name}"` : "Add New Menu Item"}
                </h2>
                <p className="font-body text-xs text-brand-slate mt-0.5">
                  Changes sync instantly to your Guest Menu Card
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-brand-ivory-dark flex items-center justify-center text-brand-slate hover:text-brand-charcoal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form Body */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5 scrollbar-elegant">
              {/* Food Photo Section */}
              <div className="bg-brand-ivory/60 rounded-xl p-4 border border-brand-ivory-muted space-y-3">
                <label className="flex items-center gap-1.5 text-xs font-body font-semibold text-brand-charcoal">
                  <ImageIcon className="w-4 h-4 text-brand-gold-dark" />
                  Food Photo
                </label>

                <div className="flex flex-col sm:flex-row gap-4 items-start">
                  {/* Preview */}
                  <div className="relative w-full sm:w-36 h-28 rounded-xl overflow-hidden bg-brand-ivory-dark border border-brand-ivory-muted shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imageUrl || FALLBACK_FOOD_IMAGE}
                      alt="Dish preview"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = FALLBACK_FOOD_IMAGE;
                      }}
                    />
                  </div>

                  {/* Upload + URL inputs */}
                  <div className="flex-1 w-full space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-brand-charcoal text-brand-ivory text-xs font-body font-medium cursor-pointer hover:bg-brand-charcoal-light transition-colors">
                        <Upload className="w-3.5 h-3.5 text-brand-gold" />
                        {uploadingPhoto ? "Processing..." : "Upload Photo"}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handlePhotoUpload}
                          className="hidden"
                          disabled={uploadingPhoto}
                        />
                      </label>
                      <span className="text-[11px] font-body text-brand-slate">
                        JPG, PNG, or WebP (auto-optimized)
                      </span>
                    </div>

                    <div className="relative">
                      <Link2 className="w-3.5 h-3.5 text-brand-slate absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={imageUrl.startsWith("data:") ? "" : imageUrl}
                        onChange={(e) => setImageUrl(e.target.value)}
                        placeholder={
                          imageUrl.startsWith("data:")
                            ? "Uploaded custom photo active (or paste URL to replace)"
                            : "Or paste image URL (https://...)"
                        }
                        className="w-full pl-9 pr-3 py-2 text-xs font-body border border-brand-ivory-muted rounded-lg bg-white text-brand-charcoal focus:outline-none focus:ring-2 focus:ring-brand-gold/40 focus:border-brand-gold"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Name & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-body font-medium text-brand-slate mb-1.5">
                    Dish Name *
                  </label>
                  <input
                    className={inputCls}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Wagyu Beef Carpaccio"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-body font-medium text-brand-slate mb-1.5">
                    Category *
                  </label>
                  <select
                    className={inputCls}
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {selectableCategories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.icon} {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Price, Prep Time, Calories */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-body font-medium text-brand-slate mb-1.5">
                    Price ({branding.currency}) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    className={inputCls}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-body font-medium text-brand-slate mb-1.5">
                    Prep Time (min)
                  </label>
                  <input
                    type="number"
                    min="1"
                    className={inputCls}
                    value={preparationTime}
                    onChange={(e) => setPreparationTime(e.target.value)}
                    placeholder="15"
                  />
                </div>
                <div>
                  <label className="block text-xs font-body font-medium text-brand-slate mb-1.5">
                    Calories (kcal)
                  </label>
                  <input
                    type="number"
                    min="0"
                    className={inputCls}
                    value={calories}
                    onChange={(e) => setCalories(e.target.value)}
                    placeholder="420"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-body font-medium text-brand-slate mb-1.5">
                  Description
                </label>
                <textarea
                  rows={3}
                  className={cn(inputCls, "resize-none")}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe ingredients, preparation style, and pairing notes..."
                />
              </div>

              {/* Dietary Tags */}
              <div>
                <label className="block text-xs font-body font-medium text-brand-slate mb-2">
                  Dietary &amp; Chef Badges
                </label>
                <div className="flex flex-wrap gap-2">
                  {ALL_DIETARY_TAGS.map((tag) => {
                    const selected = dietaryTags.includes(tag);
                    return (
                      <button
                        type="button"
                        key={tag}
                        onClick={() => toggleTag(tag)}
                        className={cn(
                          "px-3 py-1.5 rounded-full text-xs font-body font-medium border transition-all",
                          selected
                            ? "bg-brand-charcoal text-brand-gold border-brand-charcoal"
                            : "bg-white text-brand-slate border-brand-ivory-muted hover:border-brand-gold/50"
                        )}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Toggles */}
              <div className="flex flex-wrap gap-6 pt-1">
                <label className="flex items-center gap-2.5 cursor-pointer text-sm font-body text-brand-charcoal">
                  <input
                    type="checkbox"
                    checked={isAvailable}
                    onChange={(e) => setIsAvailable(e.target.checked)}
                    className="w-4 h-4 accent-brand-charcoal rounded"
                  />
                  Available on Guest Menu
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer text-sm font-body text-brand-charcoal">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="w-4 h-4 accent-brand-gold rounded"
                  />
                  Pin as Featured
                </label>
              </div>

              {error && (
                <p className="text-xs font-body text-red-600 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
                  {error}
                </p>
              )}

              {/* Footer */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-brand-ivory-muted">
                <Button type="button" variant="ghost" onClick={onClose}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" loading={saving}>
                  <Save className="w-4 h-4" />
                  {item ? "Save Changes" : "Add to Menu"}
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
