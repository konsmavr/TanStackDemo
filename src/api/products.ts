// src/api/products.ts
// API layer with types and mock data

export interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
  description: string;
}

export interface CreateProductInput {
  name: string;
  price: number;
  stock: number;
  category: string;
  description: string;
}

export interface UpdateProductInput {
  id: string;
  name?: string;
  price?: number;
  stock?: number;
  category?: string;
  description?: string;
}

// Mock database
let mockProducts: Product[] = [
  {
    id: '1',
    name: 'MacBook Pro',
    price: 2499,
    stock: 12,
    category: 'Laptops',
    description: 'Powerful laptop for professionals',
  },
  {
    id: '2',
    name: 'Magic Mouse',
    price: 79,
    stock: 45,
    category: 'Accessories',
    description: 'Wireless mouse with multi-touch',
  },
  {
    id: '3',
    name: 'iPad Pro',
    price: 1099,
    stock: 8,
    category: 'Tablets',
    description: '12.9-inch Liquid Retina display',
  },
  {
    id: '4',
    name: 'AirPods Pro',
    price: 249,
    stock: 67,
    category: 'Audio',
    description: 'Active noise cancellation',
  },
  {
    id: '5',
    name: 'iPhone 15 Pro',
    price: 999,
    stock: 23,
    category: 'Phones',
    description: 'Titanium design with A17 Pro chip',
  },
];

// Simulate network delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Simulate random failures (10% chance)
const maybeFailRequest = () => {
  if (Math.random() < 0.1) {
    throw new Error('Network error: Request failed');
  }
};

// ============================================================================
// API FUNCTIONS
// ============================================================================

/**
 * Fetch all products
 */
export const fetchProducts = async (): Promise<Product[]> => {
  await delay(800);
  maybeFailRequest();
  return [...mockProducts];
};

/**
 * Fetch single product by ID
 */
export const fetchProduct = async (id: string): Promise<Product> => {
  await delay(500);
  maybeFailRequest();
  
  const product = mockProducts.find((p) => p.id === id);
  if (!product) {
    throw new Error(`Product with id ${id} not found`);
  }
  return { ...product };
};

/**
 * Fetch products by category
 */
export const fetchProductsByCategory = async (
  category: string
): Promise<Product[]> => {
  await delay(600);
  maybeFailRequest();
  
  return mockProducts.filter((p) => p.category === category);
};

/**
 * Create new product
 */
export const createProduct = async (
  input: CreateProductInput
): Promise<Product> => {
  await delay(700);
  maybeFailRequest();
  
  const newProduct: Product = {
    id: Date.now().toString(),
    ...input,
  };
  
  mockProducts.push(newProduct);
  return newProduct;
};

/**
 * Update existing product
 */
export const updateProduct = async (
  input: UpdateProductInput
): Promise<Product> => {
  await delay(700);
  maybeFailRequest();
  
  const index = mockProducts.findIndex((p) => p.id === input.id);
  if (index === -1) {
    throw new Error(`Product with id ${input.id} not found`);
  }
  
  const updatedProduct = {
    ...mockProducts[index],
    ...input,
  };
  
  mockProducts[index] = updatedProduct;
  return updatedProduct;
};

/**
 * Delete product
 */
export const deleteProduct = async (id: string): Promise<void> => {
  await delay(500);
  maybeFailRequest();
  
  const index = mockProducts.findIndex((p) => p.id === id);
  if (index === -1) {
    throw new Error(`Product with id ${id} not found`);
  }
  
  mockProducts.splice(index, 1);
};

/**
 * Update product stock
 */
export const updateStock = async (
  id: string,
  quantity: number
): Promise<Product> => {
  await delay(500);
  // Higher failure rate for demo (20%)
  if (Math.random() < 0.2) {
    throw new Error('Failed to update stock');
  }
  
  const index = mockProducts.findIndex((p) => p.id === id);
  if (index === -1) {
    throw new Error(`Product with id ${id} not found`);
  }
  
  mockProducts[index].stock += quantity;
  return { ...mockProducts[index] };
};

/**
 * Search products by name
 */
export const searchProducts = async (query: string): Promise<Product[]> => {
  await delay(400);
  maybeFailRequest();
  
  const lowerQuery = query.toLowerCase();
  return mockProducts.filter((p) =>
    p.name.toLowerCase().includes(lowerQuery)
  );
};