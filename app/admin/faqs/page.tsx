"use client";

import { useState, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { Plus, Pencil, Trash2, Search, BookOpen, Loader2, Check, AlertTriangle, ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";

const PAGE_SIZE = 10;

type Faq = {
  id: string;
  question: string;
  answer: string;
  category: string | null;
  createdAt: string;
};

export default function AdminFaqsPage() {
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [loadingList, setLoadingList] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const [faqToDelete, setFaqToDelete] = useState<Faq | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [currentPage, setCurrentPage] = useState(1);

  const fetchFaqs = (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoadingList(true);
    fetch("/api/admin/faqs")
      .then((res) => res.json())
      .then((data) => {
        setFaqs(data);
        setLoadingList(false);
        setRefreshing(false);
      })
      .catch(() => {
        setLoadingList(false);
        setRefreshing(false);
      });
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  useEffect(() => {
    let mounted = true;
    fetch("/api/admin/faqs")
      .then((res) => res.json())
      .then((data) => {
        if (mounted) {
          setFaqs(data);
          setLoadingList(false);
        }
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const method = editingId ? "PUT" : "POST";
    const body = editingId
      ? { id: editingId, question, answer, category }
      : { question, answer, category };

    try {
      await fetch("/api/admin/faqs", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      showToast(editingId ? "FAQ updated successfully" : "FAQ created successfully");
      resetForm();
      fetchFaqs();
    } catch {
      showToast("Failed to save FAQ");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (faq: Faq) => {
    setEditingId(faq.id);
    setQuestion(faq.question);
    setAnswer(faq.answer);
    setCategory(faq.category || "");
    setShowForm(true);
  };

  const handleDelete = async () => {
    if (!faqToDelete) return;
    setDeletingId(faqToDelete.id);
    try {
      await fetch("/api/admin/faqs", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: faqToDelete.id }),
      });
      showToast("FAQ deleted successfully");
      fetchFaqs();
      setFaqToDelete(null);
    } catch {
      showToast("Failed to delete FAQ");
    } finally {
      setDeletingId(null);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setQuestion("");
    setAnswer("");
    setCategory("");
    setShowForm(false);
  };

  const categories = useMemo(() => {
    const set = new Set<string>();
    faqs.forEach((f) => {
      if (f.category) set.add(f.category);
    });
    return ["All", ...Array.from(set).sort()];
  }, [faqs]);

  const filteredFaqs = useMemo(() => {
    return faqs.filter((f) => {
      const matchesSearch =
        f.question.toLowerCase().includes(search.toLowerCase()) ||
        f.answer.toLowerCase().includes(search.toLowerCase()) ||
        (f.category || "").toLowerCase().includes(search.toLowerCase());
      const matchesCategory =
        activeCategory === "All" || f.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [faqs, search, activeCategory]);

  const totalPages = Math.max(1, Math.ceil(filteredFaqs.length / PAGE_SIZE));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const paginatedFaqs = filteredFaqs.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const categoryCount = (cat: string) =>
    cat === "All"
      ? faqs.length
      : faqs.filter((f) => f.category === cat).length;

  return (
    <div className="max-w-5xl space-y-6">
      {/* Toast */}
      {toast && (
        <div className="fixed top-20 right-4 z-50 flex items-center gap-2 rounded-lg bg-green-600 px-4 py-3 text-sm text-white shadow-lg animate-fade-in-down">
          <Check className="h-4 w-4" />
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Knowledge Base</h1>
          <p className="mt-1 text-zinc-500 text-sm sm:text-base">
            Manage banking FAQs for the chatbot
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchFaqs(true)}
            disabled={refreshing}
            title="Refresh FAQ list"
            className="flex items-center justify-center gap-2 rounded-lg border border-zinc-200 dark:border-zinc-800 px-3 py-2.5 text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-50 transition-colors"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            Add FAQ
          </button>
        </div>
      </div>

      {/* Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4 sm:p-6"
        >
          <h2 className="text-lg font-semibold">
            {editingId ? "Edit FAQ" : "New FAQ"}
          </h2>
          <div className="space-y-2">
            <label className="text-sm font-medium">Question</label>
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              required
              className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="How do I reset my mobile banking password?"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Answer</label>
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              required
              rows={3}
              className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="To reset your mobile banking password..."
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Category (optional)</label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Accounts, Loans, Cards, etc."
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {editingId ? "Updating..." : "Creating..."}
                </>
              ) : (
                editingId ? "Update" : "Create"
              )}
            </button>
            <button
              type="button"
              onClick={resetForm}
              disabled={submitting}
              className="rounded-md border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Search */}
      {faqs.length > 0 && (
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
            placeholder="Search FAQs..."
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 pl-10 pr-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      )}

      {/* Category Tabs */}
      {faqs.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setActiveCategory(cat);
                setCurrentPage(1);
              }}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                activeCategory === cat
                  ? "bg-blue-600 text-white"
                  : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700"
              }`}
            >
              {cat}
              <span
                className={`ml-1.5 rounded-full px-1.5 py-0.5 text-[10px] ${
                  activeCategory === cat
                    ? "bg-blue-500 text-white"
                    : "bg-zinc-200 dark:bg-zinc-700 text-zinc-500"
                }`}
              >
                {categoryCount(cat)}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* FAQ List */}
      <div className="space-y-3">
        {/* Loading state */}
        {loadingList && (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-20 rounded-full bg-zinc-200 dark:bg-zinc-800 animate-pulse" />
                    <div className="h-4 w-3/4 rounded bg-zinc-200 dark:bg-zinc-800 animate-pulse" />
                    <div className="h-3 w-full rounded bg-zinc-100 dark:bg-zinc-900 animate-pulse" />
                    <div className="h-3 w-5/6 rounded bg-zinc-100 dark:bg-zinc-900 animate-pulse" />
                  </div>
                  <div className="flex gap-1">
                    <div className="h-8 w-8 rounded-md bg-zinc-100 dark:bg-zinc-800 animate-pulse" />
                    <div className="h-8 w-8 rounded-md bg-zinc-100 dark:bg-zinc-800 animate-pulse" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loadingList && faqs.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 py-16">
            <BookOpen className="h-12 w-12 text-zinc-300 dark:text-zinc-700" />
            <p className="mt-4 text-sm text-zinc-500">
              No FAQs yet. Click &quot;Add FAQ&quot; to create your first one.
            </p>
          </div>
        )}

        {/* No search results */}
        {!loadingList && filteredFaqs.length === 0 && faqs.length > 0 && (
          <p className="text-center text-zinc-500 py-8">
            No FAQs match your search.
          </p>
        )}

        {/* FAQ cards */}
        {!loadingList && paginatedFaqs.map((faq) => (
          <div
            key={faq.id}
            className={`rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all ${
              deletingId === faq.id ? "opacity-50" : ""
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                {faq.category && (
                  <span className="inline-block rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-xs px-2 py-0.5 mb-2">
                    {faq.category}
                  </span>
                )}
                <h3 className="font-medium text-sm">{faq.question}</h3>
                <p className="text-sm text-zinc-500 mt-1">{faq.answer}</p>
              </div>
              <div className="flex gap-1 shrink-0">
                <button
                  onClick={() => handleEdit(faq)}
                  className="p-2 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  <Pencil className="h-4 w-4 text-zinc-500" />
                </button>
                <button
                  onClick={() => setFaqToDelete(faq)}
                  disabled={deletingId === faq.id}
                  className="p-2 rounded-md hover:bg-red-50 dark:hover:bg-red-950 transition-colors"
                >
                  {deletingId === faq.id ? (
                    <Loader2 className="h-4 w-4 text-red-500 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4 text-red-500" />
                  )}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {!loadingList && filteredFaqs.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <p className="text-xs text-zinc-500">
            Showing {(safePage - 1) * PAGE_SIZE + 1}–
            {Math.min(safePage * PAGE_SIZE, filteredFaqs.length)} of{" "}
            {filteredFaqs.length}
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={safePage === 1}
              className="flex items-center gap-1 rounded-md border border-zinc-200 dark:border-zinc-800 px-3 py-1.5 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter(
                (p) =>
                  p === 1 ||
                  p === totalPages ||
                  Math.abs(p - safePage) <= 1
              )
              .map((p, idx, arr) => (
                <span key={p} className="flex items-center">
                  {idx > 0 && arr[idx - 1] !== p - 1 && (
                    <span className="px-1 text-zinc-400 text-xs">…</span>
                  )}
                  <button
                    onClick={() => setCurrentPage(p)}
                    className={`min-w-[32px] rounded-md px-2 py-1.5 text-xs font-medium transition-colors ${
                      p === safePage
                        ? "bg-blue-600 text-white"
                        : "border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    }`}
                  >
                    {p}
                  </button>
                </span>
              ))}

            <button
              onClick={() =>
                setCurrentPage((p) => Math.min(totalPages, p + 1))
              }
              disabled={safePage === totalPages}
              className="flex items-center gap-1 rounded-md border border-zinc-200 dark:border-zinc-800 px-3 py-1.5 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal — rendered via portal */}
      {faqToDelete && typeof document !== "undefined" && createPortal(
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in"
          onClick={() => setFaqToDelete(null)}
        >
          <div
            className="mx-4 w-full max-w-sm rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 shadow-2xl animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Icon */}
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100 dark:bg-red-950">
              <AlertTriangle className="h-7 w-7 text-red-600 dark:text-red-400" />
            </div>

            {/* Title */}
            <h3 className="text-center text-lg font-bold">
              Delete this FAQ?
            </h3>
            <p className="mt-1 text-center text-sm text-zinc-500">
              This action cannot be undone. The FAQ will be permanently removed
              from the knowledge base.
            </p>

            {/* FAQ preview */}
            <div className="mt-4 rounded-lg bg-zinc-50 dark:bg-zinc-900 p-3">
              {faqToDelete.category && (
                <span className="inline-block rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-xs px-2 py-0.5 mb-2">
                  {faqToDelete.category}
                </span>
              )}
              <p className="text-sm font-medium truncate">
                {faqToDelete.question}
              </p>
            </div>

            {/* Buttons */}
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setFaqToDelete(null)}
                disabled={deletingId === faqToDelete.id}
                className="flex-1 rounded-md border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deletingId === faqToDelete.id}
                className="flex-1 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
              >
                {deletingId === faqToDelete.id ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" />
                    Yes, Delete
                  </>
                )}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
