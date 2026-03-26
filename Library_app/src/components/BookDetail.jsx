import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useDispatch, useSelector } from "react-redux";
import {
  FiArrowLeft,
  FiBook,
  FiUser,
  FiCalendar,
  FiStar,
  FiMessageSquare,
  FiEdit3,
  FiSend,
  FiLoader,
  FiAlertCircle,
  FiX,
} from "react-icons/fi";
import { fetchBookById, createReview } from "../store/slice/authorSlice";

const authorMapper = {
  2: "J.K. Rowling",
  3: "George R.R. Martin",
  4: "Agatha Christie",
  5: "John Doe",
};

function BookDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { selectedBook, loading, error } = useSelector(
    (state) => state.authors
  );

  const [reviewer_name, setReviewerName] = useState("");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");

  const isSubmitDisabled =
    !reviewer_name?.trim() ||
    !comment?.trim() ||
    rating < 1 ||
    rating > 5 ||
    loading;

  useEffect(() => {
    const token = localStorage.getItem("token");
    dispatch(fetchBookById({ token, id }));
  }, [dispatch, id]);

  const handleAddReview = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");

    await dispatch(
      createReview({
        token,
        bookId: id,
        reviewer_name,
        rating,
        comment,
      })
    ).unwrap();
    if (createReview.fulfilled.match) {
      dispatch(fetchBookById({ token, id }));
    }
    setReviewerName("");
    setRating(0);
    setComment("");
  };

  const renderStars = (rating) =>
    Array.from({ length: 5 }, (_, i) => {
      const starValue = i + 1;
      const isFull = starValue <= rating;
      const isHalf = !isFull && starValue - 0.5 === rating;

      return (
        <FiStar
          key={i}
          className={`inline-block ${
            isFull
              ? "text-warning fill-warning"
              : isHalf
              ? "text-warning"
              : "text-gray-300"
          }`}
          style={isHalf ? { clipPath: "inset(50% 0 0 0)" } : {}}
        />
      );
    });

  /* ── Average rating helper ── */
  const avgRating = selectedBook?.reviews?.length
    ? (
        selectedBook.reviews.reduce((sum, r) => sum + r.rating, 0) /
        selectedBook.reviews.length
      ).toFixed(1)
    : null;

  /* ── Loading ── */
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
          Loading book...
        </p>
      </div>
    );
  }

  /* ── Error ── */
  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-primary-50 via-secondary-50 to-primary-100 gap-4">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="w-20 h-20 bg-error-light rounded-full flex items-center justify-center"
        >
          <FiAlertCircle className="text-4xl text-error" />
        </motion.div>
        <p className="text-2xl font-bold text-error">Failed to load book</p>
        <p className="text-gray-600 text-sm">{error.messages}</p>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate("/")}
          className="mt-4 px-6 py-3 bg-gradient-to-r from-primary-600 to-secondary-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl"
        >
          Back to Library
        </motion.button>
      </div>
    );
  }

  if (!selectedBook) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-secondary-50 to-primary-100 py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Back Button */}
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-gray-700 font-medium px-4 py-2 rounded-xl hover:bg-white hover:shadow-md transition-all duration-200"
        >
          <FiArrowLeft />
          Back to Library
        </motion.button>

        {/* ── Hero Card ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100"
        >
          {/* Coloured banner */}
          <div className="bg-gradient-to-br from-primary-600 via-primary-700 to-secondary-600 px-8 py-10 relative overflow-hidden">
            {/* Decorative circles */}
            <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full translate-x-24 -translate-y-24"></div>
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full -translate-x-16 translate-y-16"></div>

            <div className="relative z-10">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary-100 mb-4 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
                <FiBook />
                Book Detail
              </span>
              <h1 className="text-4xl font-extrabold text-white leading-tight mb-6">
                {selectedBook.title}
              </h1>
              <div className="flex flex-wrap gap-4 text-sm text-primary-100 font-medium">
                <span className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
                  <FiUser className="text-base" />
                  <span>
                    {authorMapper[selectedBook.author] ?? "Unknown Author"}
                  </span>
                </span>
                <span className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
                  <FiCalendar className="text-base" />
                  <span>{selectedBook.publication_date}</span>
                </span>
                {avgRating && (
                  <span className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
                    <div className="flex text-base">
                      {renderStars(Math.round(parseFloat(avgRating)))}
                    </div>
                    <span className="font-bold">{avgRating} / 5</span>
                    <span className="opacity-80">
                      ({selectedBook.reviews.length} review
                      {selectedBook.reviews.length !== 1 ? "s" : ""})
                    </span>
                  </span>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        {/* ── Reviews Section ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100"
        >
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
            <FiMessageSquare className="text-secondary-600 text-2xl" />
            Reader Reviews
            {selectedBook.reviews?.length > 0 && (
              <span className="text-sm bg-secondary-100 text-secondary-700 font-bold px-3 py-1 rounded-full">
                {selectedBook.reviews.length}
              </span>
            )}
          </h2>

          {!selectedBook.reviews?.length ? (
            <div className="flex flex-col items-center py-12 text-gray-400 gap-3">
              <FiMessageSquare className="text-6xl opacity-50" />
              <p className="text-lg font-medium">
                No reviews yet — be the first!
              </p>
            </div>
          ) : (
            <div className="space-y-4 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
              {selectedBook.reviews.map((review) => (
                <motion.div
                  key={review.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl border border-gray-100 bg-gray-50 p-5 hover:bg-primary-50 hover:border-primary-200 transition-all duration-200"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-600 to-secondary-600 text-white flex items-center justify-center text-sm font-bold shrink-0 shadow-md">
                        {review.reviewer_name?.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-semibold text-gray-800 text-base">
                        {review.reviewer_name}
                      </span>
                    </div>
                    <div className="flex text-lg">
                      {renderStars(review.rating)}
                    </div>
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed pl-13">
                    {review.comment}
                  </p>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        {/* ── Add Review Form ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100"
        >
          <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
            <FiEdit3 className="text-primary-600 text-2xl" />
            Write a Review
          </h3>
          <form onSubmit={handleAddReview} className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Your Name
              </label>
              <input
                type="text"
                placeholder="e.g. Jane Doe"
                value={reviewer_name}
                onChange={(e) => setReviewerName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm placeholder-gray-400 transition-all duration-200 bg-white hover:border-gray-300"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-3">
                Rating
              </label>

              <div className="flex gap-3">
                {[1, 2, 3, 4, 5].map((star) => {
                  const isFull = star <= (hoverRating || rating);
                  const isHalf =
                    (hoverRating || rating) >= star - 0.5 &&
                    (hoverRating || rating) < star;

                  return (
                    <div
                      key={star}
                      className="relative cursor-pointer"
                      onMouseLeave={() => setHoverRating(0)}
                    >
                      {/* LEFT HALF */}
                      <motion.div
                        className="absolute left-0 w-1/2 h-full z-10"
                        onMouseEnter={() => setHoverRating(star - 0.5)}
                        onClick={() => setRating(star - 0.5)}
                      />

                      {/* RIGHT HALF */}
                      <motion.div
                        className="absolute right-0 w-1/2 h-full z-10"
                        onMouseEnter={() => setHoverRating(star)}
                        onClick={() => setRating(star)}
                      />

                      {/* STAR UI */}
                      <motion.div
                        whileHover={{ scale: 1.2 }}
                        whileTap={{ scale: 0.9 }}
                        className={`text-4xl transition-all duration-200 ${
                          isFull || isHalf
                            ? "text-warning drop-shadow-md"
                            : "text-gray-300"
                        }`}
                      >
                        <FiStar
                          className={`${
                            isFull
                              ? "fill-warning"
                              : isHalf
                              ? "fill-warning [clip-path:inset(0_50%_0_0)]"
                              : ""
                          }`}
                        />
                      </motion.div>
                    </div>
                  );
                })}

                {rating > 0 && (
                  <span className="ml-3 self-center text-sm text-gray-500 font-medium bg-gray-100 px-3 py-1 rounded-full">
                    {rating} / 5
                  </span>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Your Review
              </label>
              <textarea
                placeholder="Share your thoughts about this book..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm placeholder-gray-400 transition-all duration-200 bg-white hover:border-gray-300 resize-none"
                rows="5"
                required
              />
            </div>

            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={isSubmitDisabled}
                className={`flex-1 py-3.5 rounded-xl font-bold text-sm tracking-wide transition-all duration-200 flex items-center justify-center gap-2 ${
                  isSubmitDisabled
                    ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                    : "bg-gradient-to-r from-primary-600 to-secondary-600 text-white hover:from-primary-700 hover:to-secondary-700 shadow-lg hover:shadow-xl"
                }`}
              >
                {loading ? (
                  <>
                    <FiLoader className="animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <FiSend />
                    Submit Review
                  </>
                )}
              </motion.button>

              {(reviewer_name || comment || rating > 0) && (
                <motion.button
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  type="button"
                  onClick={() => {
                    setReviewerName("");
                    setComment("");
                    setRating(0);
                  }}
                  className="px-6 py-3.5 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-all duration-200 flex items-center justify-center gap-2"
                >
                  <FiX />
                  Clear
                </motion.button>
              )}
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}

export default BookDetails;
