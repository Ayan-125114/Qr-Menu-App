import { useState, useMemo } from "react";
import { Plus, Trash2, Pencil, Save, X, Search, Sparkles } from "lucide-react";
import { RESTAURANT_CONFIG, CATEGORIES } from "../../config/restaurant";

const EMPTY_DISH = {
  name: "",
  category: "Starters",
  price: "",
  isVeg: true,
  inStock: true,
  description: "",
};

export default function MenuManagerTab({
  menuItems,
  onAddDish,
  onUpdateDish,
  onDeleteDish,
  onSeedMenu,
}) {
  const [newDish, setNewDish] = useState(EMPTY_DISH);
  const [isSavingNew, setIsSavingNew] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(EMPTY_DISH);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");
  const [actionError, setActionError] = useState("");

  const dishCategories = CATEGORIES.filter((c) => c !== "All");

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      if (filterCategory !== "All" && item.category !== filterCategory) {
        return false;
      }
      if (
        searchQuery &&
        !item.name.toLowerCase().includes(searchQuery.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [menuItems, filterCategory, searchQuery]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newDish.name.trim() || newDish.price === "") return;

    setIsSavingNew(true);
    setActionError("");
    try {
      await onAddDish({
        ...newDish,
        name: newDish.name.trim(),
        price: Number(newDish.price),
        description: newDish.description.trim(),
      });
      setNewDish(EMPTY_DISH);
    } catch (err) {
      setActionError(err.message || "Could not add dish.");
    } finally {
      setIsSavingNew(false);
    }
  };

  const startEditing = (item) => {
    setActionError("");
    setEditingId(item._id);
    setEditForm({
      name: item.name,
      category: item.category || "Mains",
      price: String(item.price),
      isVeg: Boolean(item.isVeg),
      inStock: item.inStock !== false,
      description: item.description || "",
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editForm.name.trim() || editForm.price === "") return;

    setIsSavingEdit(true);
    setActionError("");
    try {
      await onUpdateDish(editingId, {
        name: editForm.name.trim(),
        category: editForm.category,
        price: Number(editForm.price),
        isVeg: editForm.isVeg,
        inStock: editForm.inStock,
        description: editForm.description.trim(),
      });
      setEditingId(null);
    } catch (err) {
      setActionError(err.message || "Could not update dish.");
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleToggleStock = async (item) => {
    setActionError("");
    try {
      await onUpdateDish(item._id, { inStock: !item.inStock });
    } catch (err) {
      setActionError(err.message || "Could not update stock status.");
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.name}" permanently?`)) return;
    setActionError("");
    try {
      await onDeleteDish(item._id);
      if (editingId === item._id) setEditingId(null);
    } catch (err) {
      setActionError(err.message || "Could not delete dish.");
    }
  };

  return (
    <div className="mt-5 grid gap-6 lg:grid-cols-3">
      {/* Add New Dish Form */}
      <form
        onSubmit={handleCreate}
        className="h-fit rounded-2xl border border-stone-800 bg-stone-800/60 p-4"
      >
        <h2 className="flex items-center gap-1.5 text-sm font-bold text-white">
          <Plus size={16} className="text-orange-500" />
          Add New Dish
        </h2>

        <div className="mt-3 space-y-3">
          <input
            type="text"
            required
            placeholder="Dish Name (e.g., Paneer Tikka)"
            value={newDish.name}
            onChange={(e) => setNewDish({ ...newDish, name: e.target.value })}
            className="w-full rounded-xl border border-stone-700 bg-stone-900 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
          />

          <div className="grid grid-cols-2 gap-2">
            <select
              value={newDish.category}
              onChange={(e) =>
                setNewDish({ ...newDish, category: e.target.value })
              }
              className="rounded-xl border border-stone-700 bg-stone-900 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
            >
              {dishCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <input
              type="number"
              required
              min="0"
              step="1"
              placeholder={`Price (${RESTAURANT_CONFIG.currency})`}
              value={newDish.price}
              onChange={(e) =>
                setNewDish({ ...newDish, price: e.target.value })
              }
              className="rounded-xl border border-stone-700 bg-stone-900 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
            />
          </div>

          <input
            type="text"
            placeholder="Short description (optional)"
            value={newDish.description}
            onChange={(e) =>
              setNewDish({ ...newDish, description: e.target.value })
            }
            className="w-full rounded-xl border border-stone-700 bg-stone-900 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
          />

          <div className="flex items-center justify-between gap-2 pt-1">
            <label className="flex cursor-pointer items-center gap-2 text-xs text-stone-300">
              <input
                type="checkbox"
                checked={newDish.isVeg}
                onChange={(e) =>
                  setNewDish({ ...newDish, isVeg: e.target.checked })
                }
                className="h-4 w-4 accent-green-600"
              />
              Vegetarian
            </label>

            <label className="flex cursor-pointer items-center gap-2 text-xs text-stone-300">
              <input
                type="checkbox"
                checked={newDish.inStock}
                onChange={(e) =>
                  setNewDish({ ...newDish, inStock: e.target.checked })
                }
                className="h-4 w-4 accent-orange-600"
              />
              In Stock
            </label>
          </div>

          <button
            type="submit"
            disabled={isSavingNew}
            className="w-full rounded-xl bg-orange-600 py-2.5 text-xs font-bold text-white hover:bg-orange-500 disabled:opacity-50"
          >
            {isSavingNew ? "Adding..." : "Add to Live Menu"}
          </button>
        </div>
      </form>

      {/* Existing Menu List */}
      <div className="space-y-3 lg:col-span-2">
        {actionError && (
          <div className="rounded-xl border border-red-800 bg-red-950/60 px-3 py-2 text-xs text-red-300">
            {actionError}
          </div>
        )}

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
            />
            <input
              type="text"
              placeholder="Search dishes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-stone-700 bg-stone-800/80 py-2 pl-9 pr-3 text-xs text-white focus:border-orange-500 focus:outline-none"
            />
          </div>

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="rounded-xl border border-stone-700 bg-stone-800/80 px-3 py-2 text-xs text-white focus:border-orange-500 focus:outline-none"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {menuItems.length === 0 && (
          <div className="rounded-2xl border border-dashed border-stone-700 p-8 text-center">
            <p className="text-sm text-stone-400">
              Your live menu is empty. Add a dish on the left or load sample dishes to get started.
            </p>
            <button
              onClick={onSeedMenu}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-stone-800 px-4 py-2 text-xs font-bold text-orange-400 hover:bg-stone-700"
            >
              <Sparkles size={14} />
              Load Sample Menu
            </button>
          </div>
        )}

        {menuItems.length > 0 && filteredItems.length === 0 && (
          <p className="py-10 text-center text-sm text-stone-500">
            No dishes match your search or category filter.
          </p>
        )}

        {filteredItems.map((item) => {
          const isEditing = editingId === item._id;

          if (isEditing) {
            return (
              <form
                key={item._id}
                onSubmit={handleSaveEdit}
                className="space-y-3 rounded-2xl border border-orange-500 bg-stone-800 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-orange-400">
                    Editing Dish
                  </span>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="rounded-lg p-1 text-stone-400 hover:bg-stone-700 hover:text-white"
                  >
                    <X size={15} />
                  </button>
                </div>

                <div className="grid gap-2 sm:grid-cols-3">
                  <input
                    type="text"
                    required
                    value={editForm.name}
                    onChange={(e) =>
                      setEditForm({ ...editForm, name: e.target.value })
                    }
                    placeholder="Dish name"
                    className="rounded-xl border border-stone-700 bg-stone-900 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none sm:col-span-2"
                  />

                  <input
                    type="number"
                    required
                    min="0"
                    step="1"
                    value={editForm.price}
                    onChange={(e) =>
                      setEditForm({ ...editForm, price: e.target.value })
                    }
                    placeholder="Price"
                    className="rounded-xl border border-stone-700 bg-stone-900 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div className="grid gap-2 sm:grid-cols-2">
                  <select
                    value={editForm.category}
                    onChange={(e) =>
                      setEditForm({ ...editForm, category: e.target.value })
                    }
                    className="rounded-xl border border-stone-700 bg-stone-900 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                  >
                    {dishCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    value={editForm.description}
                    onChange={(e) =>
                      setEditForm({ ...editForm, description: e.target.value })
                    }
                    placeholder="Description"
                    className="rounded-xl border border-stone-700 bg-stone-900 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-4">
                    <label className="flex cursor-pointer items-center gap-2 text-xs text-stone-300">
                      <input
                        type="checkbox"
                        checked={editForm.isVeg}
                        onChange={(e) =>
                          setEditForm({ ...editForm, isVeg: e.target.checked })
                        }
                        className="h-4 w-4 accent-green-600"
                      />
                      Vegetarian
                    </label>

                    <label className="flex cursor-pointer items-center gap-2 text-xs text-stone-300">
                      <input
                        type="checkbox"
                        checked={editForm.inStock}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            inStock: e.target.checked,
                          })
                        }
                        className="h-4 w-4 accent-orange-600"
                      />
                      In Stock
                    </label>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="rounded-xl bg-stone-700 px-3 py-1.5 text-xs font-semibold text-stone-200 hover:bg-stone-600"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSavingEdit}
                      className="inline-flex items-center gap-1 rounded-xl bg-green-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-green-500 disabled:opacity-50"
                    >
                      <Save size={13} />
                      {isSavingEdit ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </div>
              </form>
            );
          }

          return (
            <div
              key={item._id}
              className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5 ${
                item.inStock
                  ? "border-stone-800 bg-stone-800/60"
                  : "border-red-900/60 bg-stone-900 opacity-75"
              }`}
            >
              <div className="min-w-[190px] flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`h-2.5 w-2.5 rounded-xs ${
                      item.isVeg ? "bg-green-500" : "bg-red-500"
                    }`}
                  />
                  <h3 className="text-sm font-bold text-white">{item.name}</h3>
                  <span className="rounded-md bg-stone-700 px-2 py-0.5 text-[10px] text-stone-300">
                    {item.category}
                  </span>
                </div>
                {item.description && (
                  <p className="mt-1 text-xs text-stone-400">
                    {item.description}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-stone-900 px-2.5 py-1.5 text-xs font-bold text-orange-400">
                  {RESTAURANT_CONFIG.currency}
                  {item.price}
                </span>

                <button
                  onClick={() => handleToggleStock(item)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                    item.inStock
                      ? "bg-green-900/60 text-green-300 hover:bg-green-900"
                      : "bg-red-900/60 text-red-300 hover:bg-red-900"
                  }`}
                >
                  {item.inStock ? "In Stock" : "Out of Stock"}
                </button>

                <button
                  onClick={() => startEditing(item)}
                  className="inline-flex items-center gap-1 rounded-lg bg-stone-800 px-2.5 py-1.5 text-xs font-semibold text-stone-200 hover:bg-stone-700"
                  title="Edit Dish"
                >
                  <Pencil size={13} />
                  Edit
                </button>

                <button
                  onClick={() => handleDelete(item)}
                  className="rounded-lg bg-stone-800 p-1.5 text-stone-400 hover:bg-red-900/60 hover:text-red-300"
                  title="Delete Dish"
                  aria-label={`Delete ${item.name}`}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
