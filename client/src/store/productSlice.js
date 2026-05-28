import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as apiService from '../services/api';

// Async thunk for fetching products catalog
export const getProducts = createAsyncThunk(
  'products/getProducts',
  async (params, { rejectWithValue }) => {
    try {
      const data = await apiService.fetchProducts(params);
      if (data && data.success) {
        return data.products;
      }
      return rejectWithValue('Failed to load products.');
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch products catalog'
      );
    }
  }
);

// Async thunk for fetching a single product detailed page
export const getProductById = createAsyncThunk(
  'products/getProductById',
  async (id, { rejectWithValue }) => {
    try {
      const data = await apiService.fetchProductById(id);
      if (data && data.success) {
        return data.product;
      }
      return rejectWithValue('Product not found.');
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || `Failed to fetch product detailed details`
      );
    }
  }
);

const initialState = {
  products: [],
  currentProduct: null,
  loading: false,
  error: null
};

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    clearCurrentProduct: (state) => {
      state.currentProduct = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // getProducts thunks hooks
      .addCase(getProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload;
      })
      .addCase(getProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // getProductById thunks hooks
      .addCase(getProductById.pending, (state) => {
        state.loading = true;
        state.currentProduct = null;
        state.error = null;
      })
      .addCase(getProductById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentProduct = action.payload;
      })
      .addCase(getProductById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const { clearCurrentProduct } = productSlice.actions;

export default productSlice.reducer;
