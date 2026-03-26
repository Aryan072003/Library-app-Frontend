import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiLogOut,
  FiBook,
  FiMail,
  FiTrash2,
  FiArrowRight,
  FiCalendar,
  FiLoader,
  FiChevronDown,
  FiChevronUp,
  FiSearch,
  FiUsers,
  FiGrid,
  FiAlertTriangle,
  FiX,
} from "react-icons/fi";
import {
  fetchAuthors,
  createBook,
  deleteBook,
} from "../store/slice/authorSlice";
import AddBook from "./AddBook";

function Books({ onLogout }) {
  const dispatch = useDispatch();
  const authors = useSelector((state) => state.authors.list);
  const loading = useSelector((state) => state.authors.loading);
  const error = useSelector((state) => state.authors.error);
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [authorId, setAuthorId] = useState("");
  const [publicationDate, setPublicationDate] = useState("");
  const [expandedAuthors, setExpandedAuthors] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState(null); // bookId awaiting deletion

  /* ── Derived stats ── */
  const totalBooks = authors.reduce(
    (sum, a) => sum + (a.books?.length ?? 0),
    0,
  );

  /* ── Filtered authors/books by search query ── */
  const filteredAuthors = searchQuery.trim()
    ? authors
        .map((author) => ({
          ...author,
          books: (author.books ?? []).filter((b) =>
            b.title.toLowerCase().includes(searchQuery.toLowerCase()),
          ),
        }))
        .filter(
          (author) =>
            author.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            author.books.length > 0,
        )
    : authors;

  const handleLogout = () => {
    localStorage.removeItem("token");
    onLogout();
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    dispatch(fetchAuthors(token));
  }, [dispatch]);

  useEffect(() => {
    if (error?.status === 401) {
      localStorage.removeItem("token");
      onLogout();
    }
  }, [error, onLogout]);

  const handleBookClick = (bookId) => navigate(`/book/${bookId}`);

  const toggleAuthorBooks = (id) =>
    setExpandedAuthors((prev) => ({ ...prev, [id]: !prev[id] }));

  const isFormEmpty = !title.trim() || !authorId || !publicationDate;

  const handleAddBook = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    await dispatch(
      createBook({
        token,
        authorId,
        title,
        publicationDate,
        rating: 0,
        comment: "",
        reviewwriter: "",
      }),
    ).unwrap();
    setTitle("");
    setAuthorId("");
    setPublicationDate("");
  };

  const handleDeleteBook = async (bookId) => {
    const token = localStorage.getItem("token");
    await dispatch(deleteBook({ token, bookId })).unwrap();
    setDeleteConfirm(null);
  };

  /* ── Loading state ── */
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-primary-50 via-secondary-50 to-primary-100">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        >
          <FiLoader className="w-14 h-14 text-primary-600" />
        </motion.div>
        <p className="text-primary-700 font-medium text-lg mt-4">
          Loading library...
        </p>
      </div>
    );
  }

  /* ── No authors state ── */
  if (authors.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-primary-50 via-secondary-50 to-primary-100 px-4">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200 }}
          className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-lg mb-6"
        >
          <FiBook className="text-5xl text-primary-600" />
        </motion.div>
        <h2 className="text-3xl font-bold text-gray-900 mb-3">
          No Authors Found
        </h2>
        <p className="text-gray-600 text-center max-w-md text-lg">
          The library is empty right now. Add some authors and books to get
          started.
        </p>
      </div>
    );
  }

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 24 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4, ease: "easeOut" },
    },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-secondary-50 to-primary-100 py-12 px-4">
      {/* ── Delete Confirmation Modal ── */}
      <AnimatePresence>
        {deleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full border border-gray-100"
            >
              <div className="flex items-center gap-4 mb-5">
                <div className="w-12 h-12 bg-error-light rounded-full flex items-center justify-center shrink-0">
                  <FiAlertTriangle className="text-error text-xl" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-lg">
                    Delete Book?
                  </h3>
                  <p className="text-sm text-gray-500 mt-0.5">
                    This action cannot be undone.
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="flex-1 py-2.5 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-all duration-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDeleteBook(deleteConfirm)}
                  className="flex-1 py-2.5 bg-error text-white font-semibold rounded-xl hover:bg-red-600 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-md hover:shadow-lg"
                >
                  <FiTrash2 />
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Page Header ── */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto mb-8 flex flex-col sm:flex-row items-center justify-between gap-4"
      >
        <div className="text-center sm:text-left">
          <div className="flex items-center gap-3 justify-center sm:justify-start mb-1">
            <div className="w-12 h-12 bg-gradient-to-br from-primary-600 to-secondary-600 rounded-xl flex items-center justify-center shadow-lg">
              <FiBook className="text-white text-2xl" />
            </div>
            <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
              Book Library
            </h1>
          </div>
          <p className="text-gray-500 text-sm mt-1 ml-1">
            Browse authors, their books and reader reviews
          </p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleLogout}
          className="flex items-center gap-2 cursor-pointer bg-white border border-gray-200 text-gray-700 font-semibold text-sm px-5 py-3 rounded-xl shadow-md hover:shadow-lg hover:bg-error-light hover:text-error hover:border-error/30 transition-all duration-200"
        >
          <FiLogOut />
          Sign Out
        </motion.button>
      </motion.div>

      {/* ── Stats Bar ── */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="max-w-7xl mx-auto mb-8 grid grid-cols-2 gap-4"
      >
        <div className="bg-white rounded-2xl shadow-md px-6 py-4 flex items-center gap-4 border border-gray-100">
          <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center shrink-0">
            <FiUsers className="text-primary-600 text-lg" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider">
              Authors
            </p>
            <p className="text-2xl font-extrabold text-gray-900">
              {authors.length}
            </p>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-md px-6 py-4 flex items-center gap-4 border border-gray-100">
          <div className="w-10 h-10 bg-secondary-100 rounded-xl flex items-center justify-center shrink-0">
            <FiGrid className="text-secondary-600 text-lg" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider">
              Total Books
            </p>
            <p className="text-2xl font-extrabold text-gray-900">
              {totalBooks}
            </p>
          </div>
        </div>
      </motion.div>

      {/* ── Add Book Form ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <AddBook
          authors={authors}
          onAddBook={handleAddBook}
          loading={loading}
          isFormEmpty={isFormEmpty}
          title={title}
          setTitle={setTitle}
          authorId={authorId}
          setAuthorId={setAuthorId}
          publicationDate={publicationDate}
          setPublicationDate={setPublicationDate}
        />
      </motion.div>

      {/* ── Search Bar ── */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="max-w-7xl mx-auto mb-8"
      >
        <div className="relative">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg pointer-events-none" />
          <input
            type="text"
            placeholder="Search authors or book titles…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-12 py-3.5 bg-white border border-gray-200 rounded-2xl shadow-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm placeholder-gray-400 transition-all duration-200 hover:border-gray-300"
          />
          <AnimatePresence>
            {searchQuery && (
              <motion.button
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                onClick={() => setSearchQuery("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
              >
                <FiX />
              </motion.button>
            )}
          </AnimatePresence>
        </div>
        {searchQuery && (
          <p className="text-sm text-gray-500 mt-2 ml-1">
            Found{" "}
            <span className="font-bold text-gray-800">
              {filteredAuthors.length}
            </span>{" "}
            author{filteredAuthors.length !== 1 ? "s" : ""} matching &ldquo;
            {searchQuery}&rdquo;
          </p>
        )}
      </motion.div>

      {/* ── No search results ── */}
      {filteredAuthors.length === 0 && searchQuery ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="max-w-7xl mx-auto flex flex-col items-center py-16 text-gray-400 gap-3"
        >
          <FiSearch className="text-5xl opacity-40" />
          <p className="text-xl font-semibold text-gray-500">
            No results found
          </p>
          <p className="text-sm">Try a different author name or book title</p>
        </motion.div>
      ) : (
        /* ── Author Cards Grid ── */
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto items-start"
        >
          {filteredAuthors.map((author) => (
            <motion.div
              key={author.id}
              variants={itemVariants}
              whileHover={{ y: -6, transition: { duration: 0.25 } }}
              className="bg-white rounded-2xl shadow-lg overflow-hidden flex flex-col hover:shadow-2xl border border-gray-100 transition-shadow duration-300"
            >
              {/* ── Author Header ── */}
              <div className="bg-gradient-to-br from-primary-600 via-primary-700 to-secondary-600 px-6 pt-5 pb-4 text-white relative overflow-hidden">
                {/* Decorative blob */}
                <div className="absolute top-0 right-0 w-36 h-36 bg-white/10 rounded-full translate-x-16 -translate-y-16 pointer-events-none" />

                {/* Avatar + name row */}
                <div className="flex items-center gap-4 relative z-10 mb-4">
                  <div className="w-14 h-14 rounded-full bg-white/25 backdrop-blur-sm flex items-center justify-center text-2xl font-extrabold shadow-lg border-2 border-white/30 shrink-0">
                    {author.name?.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold leading-tight truncate">
                      {author.name}
                    </h3>
                    <div className="flex items-center gap-1.5 text-primary-100 text-xs mt-0.5 truncate">
                      <FiMail className="shrink-0" />
                      <span className="truncate">{author.email}</span>
                    </div>
                  </div>
                </div>

                {/* Book count chip + toggle button */}
                <div className="flex items-center justify-between relative z-10">
                  <span className="text-xs bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full font-medium">
                    {author.books?.length ?? 0}{" "}
                    {author.books?.length === 1 ? "book" : "books"}
                  </span>
                  <motion.button
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.93 }}
                    onClick={() => toggleAuthorBooks(author.id)}
                    className="flex items-center gap-1.5 bg-white/20 backdrop-blur-sm hover:bg-white/30 transition-all duration-200 px-3 py-1.5 rounded-xl font-semibold text-xs cursor-pointer"
                  >
                    <FiBook />
                    {expandedAuthors[author.id] ? "Hide" : "View"} Books
                    {expandedAuthors[author.id] ? (
                      <FiChevronUp />
                    ) : (
                      <FiChevronDown />
                    )}
                  </motion.button>
                </div>
              </div>

              {/* ── Expandable Books Section ── */}
              <AnimatePresence initial={false}>
                {expandedAuthors[author.id] && (
                  <motion.div
                    key="books-panel"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    style={{ overflow: "hidden" }}
                  >
                    <div className="px-5 py-4 space-y-3 bg-white">
                      {/* Section label */}
                      <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                        <FiBook className="text-primary-500 text-sm" />
                        <h4 className="text-xs font-bold uppercase tracking-widest text-gray-500">
                          Books
                        </h4>
                        {author.books?.length > 0 && (
                          <span className="ml-auto text-xs bg-primary-100 text-primary-700 font-bold px-2 py-0.5 rounded-full">
                            {author.books.length}
                          </span>
                        )}
                      </div>

                      {/* ── No books ── */}
                      {!author.books || author.books.length === 0 ? (
                        <div className="flex flex-col items-center py-8 text-center text-gray-400">
                          <FiBook className="text-4xl mb-2 opacity-40" />
                          <p className="text-sm font-medium">
                            No books published yet
                          </p>
                        </div>
                      ) : (
                        author.books.map((book) => (
                          <motion.div
                            key={book.id}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="border border-gray-200 rounded-xl p-3.5 hover:bg-primary-50 hover:border-primary-200 transition-all duration-200 cursor-pointer group/card"
                            onClick={() => handleBookClick(book.id)}
                          >
                            {/* Title */}
                            <h5 className="font-bold text-gray-900 text-sm leading-snug line-clamp-2 mb-1.5">
                              {book.title}
                            </h5>

                            {/* Publication date */}
                            {book.publication_date && (
                              <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-2.5">
                                <FiCalendar className="shrink-0" />
                                <span>{book.publication_date}</span>
                              </div>
                            )}

                            {/* Footer row */}
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1 text-xs text-primary-600 font-semibold">
                                <span>View details</span>
                                <FiArrowRight className="group-hover/card:translate-x-1 transition-transform duration-200" />
                              </div>
                              <motion.button
                                whileHover={{ scale: 1.12 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setDeleteConfirm(book.id);
                                }}
                                title="Delete book"
                                className="p-1.5 text-gray-400 hover:text-error hover:bg-error-light rounded-lg transition-all duration-200 cursor-pointer"
                              >
                                <FiTrash2 className="text-sm" />
                              </motion.button>
                            </div>
                          </motion.div>
                        ))
                      )}
                    </div>

                    {/* Card footer */}
                    <div className="px-5 py-2.5 bg-gray-50 border-t border-gray-100 text-xs text-gray-500 font-medium">
                      {author.books?.length ?? 0}{" "}
                      {author.books?.length === 1 ? "book" : "books"} by{" "}
                      {author.name?.split(" ")[0]}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}

export default Books;
