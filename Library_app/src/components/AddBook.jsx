import React from "react";
import { motion } from "framer-motion";
import { FiPlus, FiBook, FiUser, FiCalendar } from "react-icons/fi";

const AddBook = ({
  authors,
  onAddBook,
  loading,
  isFormEmpty,
  title,
  setTitle,
  authorId,
  setAuthorId,
  publicationDate,
  setPublicationDate,
}) => {
  const fieldClass =
    "w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm placeholder-gray-400 transition-all duration-200 bg-white hover:border-gray-300";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-7xl mx-auto mb-10"
    >
      <div className="bg-gradient-to-br from-white to-primary-50 rounded-3xl shadow-xl p-8 border border-gray-100">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-gradient-to-br from-primary-600 to-secondary-600 rounded-xl flex items-center justify-center shadow-lg">
            <FiPlus className="text-white text-2xl" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Add New Book</h2>
            <p className="text-sm text-gray-500">
              Fill in the details below to add a book to the library
            </p>
          </div>
        </div>

        <form className="space-y-5" onSubmit={onAddBook}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Book Title */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                <FiBook className="inline-block mr-1.5 text-primary-600" />
                Book Title
              </label>
              <input
                type="text"
                name="title"
                placeholder="Enter book title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={fieldClass}
              />
            </div>

            {/* Author */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                <FiUser className="inline-block mr-1.5 text-secondary-600" />
                Author
              </label>
              <select
                name="authorId"
                value={authorId}
                onChange={(e) => setAuthorId(e.target.value)}
                className={fieldClass}
              >
                <option value="">Select an author</option>
                {authors
                  .filter(
                    (author) => author.name.toLowerCase() !== "select an author"
                  )
                  .map((author) => (
                    <option key={author.id} value={author.id}>
                      {author.name}
                    </option>
                  ))}
              </select>
            </div>
          </div>

          {/* Publication Date */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
              <FiCalendar className="inline-block mr-1.5 text-primary-600" />
              Publication Date
            </label>
            <input
              type="date"
              name="publicationDate"
              value={publicationDate}
              onChange={(e) => setPublicationDate(e.target.value)}
              className={fieldClass}
            />
          </div>

          <div className="flex items-center gap-4 pt-4">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={isFormEmpty || loading}
              className={`flex-1 py-3.5 rounded-xl font-bold text-sm tracking-wide transition-all duration-200 flex items-center justify-center gap-2 ${
                isFormEmpty || loading
                  ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                  : "bg-gradient-to-r from-primary-600 to-secondary-600 text-white hover:from-primary-700 hover:to-secondary-700 shadow-lg hover:shadow-xl"
              }`}
            >
              {loading ? (
                <>
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <FiPlus />
                  Add Book
                </>
              )}
            </motion.button>

            {!isFormEmpty && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                type="button"
                onClick={() => {
                  setTitle("");
                  setAuthorId("");
                  setPublicationDate("");
                }}
                className="px-6 py-3.5 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-all duration-200"
              >
                Reset
              </motion.button>
            )}
          </div>
        </form>
      </div>
    </motion.div>
  );
};

export default AddBook;
