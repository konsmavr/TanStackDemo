// src/App.tsx
// Main application with TanStack Query and Zustand

import { useQuery, useMutation, useQueryClient,QueryClientProvider } from '@tanstack/react-query';
import { useUIStore } from './stores/uiStore';
import {
  fetchProducts,
  updateStock,
  deleteProduct,
  type Product,
} from './api/products';
import {
  RefreshCw,
  Loader,
  AlertCircle,
  CheckCircle,
  Sun,
  Moon,
  Plus,
  Trash2,
  Filter,
  X,
} from 'lucide-react';

function App() {
  const queryClient = useQueryClient();
  
  // Zustand UI state
  const theme = useUIStore((state) => state.theme);
  const toggleTheme = useUIStore((state) => state.toggleTheme);
  const stockFilter = useUIStore((state) => state.stockFilter);
  const setStockFilter = useUIStore((state) => state.setStockFilter);
  const categoryFilter = useUIStore((state) => state.categoryFilter);
  const setCategoryFilter = useUIStore((state) => state.setCategoryFilter);
  const clearFilters = useUIStore((state) => state.clearFilters);
  
  const isDark = theme === 'dark';
  
  // ============================================================================
  // TANSTACK QUERY - Fetch Products
  // ============================================================================
  
  const {
    data: products = [],
    isLoading,
    isError,
    error,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ['products'], // Unique key for this query
    queryFn: fetchProducts, // Function to fetch data
    staleTime: 30000, // Data fresh for 30 seconds
  });
  
  // ============================================================================
  // TANSTACK MUTATION - Update Stock with Optimistic Updates
  // ============================================================================
  
  const updateStockMutation = useMutation({
    mutationFn: ({ id, quantity }: { id: string; quantity: number }) =>
      updateStock(id, quantity),
    
    // Optimistic update - runs immediately before API call
    onMutate: async ({ id, quantity }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['products'] });
      
      // Snapshot the previous value
      const previousProducts = queryClient.getQueryData<Product[]>(['products']);
      
      // Optimistically update the cache
      queryClient.setQueryData<Product[]>(['products'], (old = []) =>
        old.map((p) =>
          p.id === id ? { ...p, stock: p.stock + quantity } : p
        )
      );
      
      // Return context with snapshot
      return { previousProducts };
    },
    
    // On error, roll back to previous value
    onError: (err, variables, context) => {
      if (context?.previousProducts) {
        queryClient.setQueryData(['products'], context.previousProducts);
      }
    },
    
    // Always refetch after error or success
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
  
  // ============================================================================
  // TANSTACK MUTATION - Delete Product
  // ============================================================================
  
  const deleteProductMutation = useMutation({
    mutationFn: deleteProduct,
    
    onSuccess: () => {
      // Invalidate and refetch products
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
  
  // ============================================================================
  // FILTERING LOGIC
  // ============================================================================
  
  const filteredProducts = products.filter((product) => {
    // Stock filter
    if (stockFilter === 'low' && product.stock >= 20) return false;
    if (stockFilter === 'high' && product.stock < 20) return false;
    
    // Category filter
    if (categoryFilter !== 'all' && product.category !== categoryFilter)
      return false;
    
    return true;
  });
  
  // Get unique categories
  const categories = Array.from(new Set(products.map((p) => p.category)));
  
  // ============================================================================
  // HANDLERS
  // ============================================================================
  
  const handleAddStock = (id: string) => {
    updateStockMutation.mutate({ id, quantity: 5 });
  };
  
  const handleRemoveStock = (id: string) => {
    updateStockMutation.mutate({ id, quantity: -5 });
  };
  
  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this product?')) {
      deleteProductMutation.mutate(id);
    }
  };
  
  // ============================================================================
  // RENDER
  // ============================================================================
  
  return (
    <QueryClientProvider client={queryClient}>
    <div
      className={`min-h-screen transition-colors duration-200 ${
        isDark ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">
              TanStack Query + Zustand Demo
            </h1>
            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Production-ready state management in action
            </p>
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={() => refetch()}
              disabled={isFetching}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition ${
                isDark
                  ? 'bg-blue-600 hover:bg-blue-700'
                  : 'bg-blue-500 hover:bg-blue-600'
              } text-white disabled:opacity-50`}
            >
              <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} />
              Refetch
            </button>
            
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-lg ${
                isDark ? 'bg-gray-800 hover:bg-gray-700' : 'bg-white hover:bg-gray-100'
              }`}
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>
        
        {/* Features Overview */}
        <div
          className={`p-6 rounded-xl mb-8 ${
            isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
          }`}
        >
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <CheckCircle className="w-6 h-6 text-green-500" />
            What You're Seeing
          </h2>
          <div className="grid sm:grid-cols-2 gap-3 text-sm">
            <div className="flex items-start gap-2">
              <span className="text-blue-500">▸</span>
              <span>
                <strong>TanStack Query:</strong> Automatic caching, background refetching
              </span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-purple-500">▸</span>
              <span>
                <strong>Zustand:</strong> Global UI state (theme, filters)
              </span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-green-500">▸</span>
              <span>
                <strong>Optimistic Updates:</strong> Instant UI, rollback on error
              </span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-orange-500">▸</span>
              <span>
                <strong>Query Invalidation:</strong> Auto-refresh on mutations
              </span>
            </div>
          </div>
        </div>
        
        {/* Filters */}
        <div
          className={`p-4 rounded-xl mb-6 ${
            isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
          }`}
        >
          <div className="flex flex-wrap items-center gap-3">
            <Filter className="w-5 h-5 text-gray-500" />
            
            {/* Stock Filter */}
            <div className="flex gap-2">
              {(['all', 'low', 'high'] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setStockFilter(filter)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                    stockFilter === filter
                      ? isDark
                        ? 'bg-purple-600 text-white'
                        : 'bg-purple-500 text-white'
                      : isDark
                      ? 'bg-gray-700 hover:bg-gray-600'
                      : 'bg-gray-100 hover:bg-gray-200'
                  }`}
                >
                  {filter === 'low' ? 'Low Stock' : filter === 'high' ? 'High Stock' : 'All Stock'}
                </button>
              ))}
            </div>
            
            {/* Category Filter */}
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${
                isDark
                  ? 'bg-gray-700 hover:bg-gray-600'
                  : 'bg-gray-100 hover:bg-gray-200'
              }`}
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            
            {/* Clear Filters */}
            {(stockFilter !== 'all' || categoryFilter !== 'all') && (
              <button
                onClick={clearFilters}
                className={`px-3 py-2 rounded-lg text-sm flex items-center gap-1 ${
                  isDark
                    ? 'bg-red-900/30 text-red-400 hover:bg-red-900/50'
                    : 'bg-red-50 text-red-600 hover:bg-red-100'
                }`}
              >
                <X className="w-4 h-4" />
                Clear
              </button>
            )}
          </div>
        </div>
        
        {/* Status Messages */}
        {isFetching && !isLoading && (
          <div
            className={`p-4 rounded-lg mb-4 flex items-center gap-3 ${
              isDark
                ? 'bg-blue-900/20 border border-blue-700/50'
                : 'bg-blue-50 border border-blue-200'
            }`}
          >
            <Loader className="w-5 h-5 animate-spin text-blue-500" />
            <span>Refetching in background...</span>
          </div>
        )}
        
        {updateStockMutation.isError && (
          <div
            className={`p-4 rounded-lg mb-4 flex items-center gap-3 ${
              isDark
                ? 'bg-red-900/20 border border-red-700/50'
                : 'bg-red-50 border border-red-200'
            }`}
          >
            <AlertCircle className="w-5 h-5 text-red-500" />
            <span>
              Update failed: {updateStockMutation.error.message} (rolled back)
            </span>
          </div>
        )}
        
        {/* Loading State */}
        {isLoading && (
          <div
            className={`p-12 rounded-xl text-center ${
              isDark ? 'bg-gray-800' : 'bg-white'
            }`}
          >
            <Loader className="w-12 h-12 animate-spin mx-auto mb-4 text-blue-500" />
            <p className="text-lg">Loading products...</p>
          </div>
        )}
        
        {/* Error State */}
        {isError && (
          <div
            className={`p-12 rounded-xl text-center ${
              isDark ? 'bg-gray-800' : 'bg-white'
            }`}
          >
            <AlertCircle className="w-12 h-12 mx-auto mb-4 text-red-500" />
            <p className="text-lg mb-2">Error loading products</p>
            <p className="text-sm opacity-60 mb-4">{error.message}</p>
            <button
              onClick={() => refetch()}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
            >
              Try Again
            </button>
          </div>
        )}
        
        {/* Products Grid */}
        {!isLoading && !isError && (
          <>
            <div className="mb-4 text-sm opacity-60">
              Showing {filteredProducts.length} of {products.length} products
            </div>
            
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  className={`p-6 rounded-xl transition ${
                    isDark
                      ? 'bg-gray-800 border border-gray-700 hover:border-gray-600'
                      : 'bg-white border border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold mb-1">{product.name}</h3>
                      <p className="text-sm opacity-60 mb-2">{product.category}</p>
                      <p className="text-2xl font-bold text-green-500">
                        ${product.price}
                      </p>
                    </div>
                    
                    <button
                      onClick={() => handleDelete(product.id)}
                      disabled={deleteProductMutation.isPending}
                      className={`p-2 rounded-lg transition ${
                        isDark
                          ? 'hover:bg-red-900/30 text-red-400'
                          : 'hover:bg-red-50 text-red-600'
                      } disabled:opacity-50`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <div
                    className={`px-3 py-1 rounded-full text-sm font-medium inline-block mb-4 ${
                      product.stock < 20
                        ? 'bg-red-100 text-red-700'
                        : 'bg-green-100 text-green-700'
                    }`}
                  >
                    Stock: {product.stock}
                  </div>
                  
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleAddStock(product.id)}
                      disabled={updateStockMutation.isPending}
                      className={`flex-1 px-4 py-2 rounded-lg transition ${
                        isDark
                          ? 'bg-green-600 hover:bg-green-700'
                          : 'bg-green-500 hover:bg-green-600'
                      } text-white disabled:opacity-50`}
                    >
                      <Plus className="w-4 h-4 inline mr-1" />
                      Add 5
                    </button>
                    
                    <button
                      onClick={() => handleRemoveStock(product.id)}
                      disabled={updateStockMutation.isPending || product.stock < 5}
                      className={`flex-1 px-4 py-2 rounded-lg transition ${
                        isDark
                          ? 'bg-orange-600 hover:bg-orange-700'
                          : 'bg-orange-500 hover:bg-orange-600'
                      } text-white disabled:opacity-50`}
                    >
                      Remove 5
                    </button>
                  </div>
                  
                  <p className="text-xs mt-3 opacity-50 text-center">
                    20% chance to fail (see optimistic rollback)
                  </p>
                </div>
              ))}
            </div>
          </>
        )}
        
        {/* Footer */}
        <div
          className={`mt-8 p-6 rounded-xl ${
            isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
          }`}
        >
          <h3 className="font-semibold mb-3">🎯 Try This:</h3>
          <ol className="list-decimal list-inside space-y-2 text-sm opacity-80">
            <li>Click "Add 5" - notice instant UI update (optimistic)</li>
            <li>Click multiple times to trigger 20% failure rate (rolls back)</li>
            <li>Open DevTools (bottom-right) to see query cache</li>
            <li>Filter products - Zustand state, no refetch needed</li>
            <li>Toggle theme - persisted to localStorage via Zustand</li>
            <li>Click Refetch within 30s - serves cache, refetches background</li>
            <li>Delete a product - see automatic query invalidation</li>
          </ol>
        </div>
      </div>
    </div>
    </QueryClientProvider>
  );
}

export default App;