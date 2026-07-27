import { create } from 'zustand';
import type { Categoria, Producto } from '../interfaces';
import { categoriasSeed, productosSeed } from '../data';

const transformSeeds = () => {
  const categorias: Categoria[] = categoriasSeed.map((cat, index) => ({
    id: String(index + 1),
    nombre: cat.nombre,
    orden: cat.orden,
  }));

  const categoriaMap = new Map<string, string>();
  categorias.forEach((cat) => categoriaMap.set(cat.nombre, cat.id));

  const productos: Producto[] = productosSeed.map((prod, index) => ({
    id: String(index + 1),
    nombre: prod.nombre,
    descripcion: prod.descripcion,
    precio: prod.precio,
    precioUSD: prod.precioUSD,
    categoriaId: categoriaMap.get(prod.categoriaNombre) || '',
    subcategoria: prod.subcategoria,
  }));

  return { categorias, productos };
};

interface MenuState {
  categorias: Categoria[];
  productos: Producto[];
  loading: boolean;
  error: string | null;
  fetchMenu: () => Promise<void>;
  loadFromStorage: () => void;
}

export const useMenuStore = create<MenuState>((set) => ({
  categorias: [],
  productos: [],
  loading: false,
  error: null,

  loadFromStorage: () => {
    const stored = localStorage.getItem('menuData');
    if (stored) {
      try {
        const data = JSON.parse(stored);
        set({
          categorias: data.categorias || [],
          productos: data.productos || [],
        });
      } catch (e) {
        console.error('Error parsing localStorage menuData', e);
      }
    }
  },

  fetchMenu: async () => {
    set({ loading: true, error: null });
    try {
      const data = transformSeeds();
      localStorage.setItem('menuData', JSON.stringify(data));
      set({
        categorias: data.categorias,
        productos: data.productos,
        loading: false,
        error: null,
      });
    } catch (error) {
      const stored = localStorage.getItem('menuData');
      if (stored) {
        try {
          const data = JSON.parse(stored);
          set({
            categorias: data.categorias || [],
            productos: data.productos || [],
            loading: false,
            error: 'Usando datos en caché',
          });
        } catch (e) {
          set({ loading: false, error: 'Error al cargar datos' });
        }
      } else {
        set({ loading: false, error: 'No se pudo cargar el menú' });
      }
    }
  },
}));
