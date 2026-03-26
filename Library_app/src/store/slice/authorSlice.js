import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_URL = "http://127.0.0.1:8000/";

export const fetchAuthors = createAsyncThunk(
  "authors/fetch",
  async (token, { rejectWithValue }) => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const response = await axios.get(`${API_URL}api/authors/`, { headers });
      return response.data;
    } catch (err) {
      const data = err.response?.data;
      const messages = data
        ? Object.values(data).flat().join(" ")
        : "Unable to reach the server.";
      return rejectWithValue({ messages, status: err.response?.status });
    }
  },
);

export const createBook = createAsyncThunk(
  "authors/createBook",
  async ({ token, authorId, title, publicationDate }, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `${API_URL}api/books/`,
        {
          author: authorId,
          title,
          publication_date: publicationDate,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      return response.data;
    } catch (err) {
      const data = err.response?.data;
      const messages = data
        ? Object.values(data).flat().join(" ")
        : "Unable to reach the server.";
      return rejectWithValue(messages);
    }
  },
);

export const deleteBook = createAsyncThunk(
  "authors/deleteBook",
  async ({ token, bookId }, { rejectWithValue }) => {
    try {
      await axios.delete(`${API_URL}api/books/${bookId}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch (err) {
      const data = err.response?.data;
      const messages = data
        ? Object.values(data).flat().join(" ")
        : "Unable to reach the server.";
      return rejectWithValue(messages);
    }
  },
);

export const addReview = createAsyncThunk(
  "authors/addReview",
  async (
    { token, bookId, rating, comment, reviewwriter },
    { rejectWithValue },
  ) => {
    try {
      const response = await axios.post(
        `${API_URL}api/reviews/`,
        {
          book: bookId,
          rating,
          comment,
          reviewer_name: reviewwriter,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      return response.data;
    } catch (err) {
      const data = err.response?.data;
      const messages = data
        ? Object.values(data).flat().join(" ")
        : "Unable to reach the server.";
      return rejectWithValue(messages);
    }
  },
);

export const fetchBookById = createAsyncThunk(
  "authors/fetchBookById",
  async ({ token, id }, { rejectWithValue }) => {
    try {
      const res = await axios.get(`${API_URL}api/books/${id}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data;
    } catch (err) {
      const data = err.response?.data;
      const messages = data
        ? Object.values(data).flat().join(" ")
        : "Unable to reach the server.";
      return rejectWithValue({ messages, status: err.response?.status });
    }
  },
);

export const createReview = createAsyncThunk(
  "authors/createReview",
  async (
    { token, bookId, reviewer_name, rating, comment },
    { rejectWithValue },
  ) => {
    try {
      const response = await axios.post(
        `${API_URL}api/reviews/`,
        {
          book: bookId,
          reviewer_name,
          rating,
          comment,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      return response.data;
    } catch (err) {
      const data = err.response?.data;
      const messages = data
        ? Object.values(data).flat().join(" ")
        : "Unable to reach the server.";
      return rejectWithValue(messages);
    }
  },
);

const authorSlice = createSlice({
  name: "authors",
  initialState: {
    list: [],
    loading: false,
    error: null,
    selectedBook: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAuthors.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAuthors.fulfilled, (state, action) => {
        state.list = action.payload;
        state.loading = false;
        state.error = null;
      })
      .addCase(fetchAuthors.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createBook.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createBook.fulfilled, (state, action) => {
        const book = action.payload;
        const author = state.list.find((a) => a.id === book.author);

        if (author) {
          if (!author.books) {
            author.books = [];
          }

          author.books.push({
            ...book,
            reviews: [], // new book has no reviews
          });
        }

        state.loading = false;
        state.error = null;
      })
      .addCase(createBook.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(deleteBook.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteBook.fulfilled, (state, action) => {
        const bookId = action.meta.arg.bookId;
        state.list.forEach((author) => {
          if (author.books) {
            author.books = author.books.filter((book) => book.id !== bookId);
          }
        });
        state.loading = false;
        state.error = null;
      })
      .addCase(deleteBook.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
    builder
      .addCase(createReview.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createReview.fulfilled, (state, action) => {
        const review = action.payload;
        const book = state.list
          .flatMap((author) => author.books || [])
          .find((b) => b.id === review.book);

        if (book) {
          if (!book.reviews) {
            book.reviews = [];
          }
          book.reviews.push(review);
        }

        state.loading = false;
        state.error = null;
      })
      .addCase(createReview.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchBookById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBookById.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.selectedBook = action.payload;
      })
      .addCase(fetchBookById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? {
          messages: "Unknown error",
          status: null,
        };
      });
  },
});

export default authorSlice.reducer;
