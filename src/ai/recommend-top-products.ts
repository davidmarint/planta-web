'use server';
/**
 * @fileOverview Recomienda los 10 productos agrícolas más demandados en la región del usuario (versión estática).
 *
 * - recommendTopProducts - Una función que recomienda los productos principales de forma estática.
 * - RecommendTopProductsInput - El tipo de entrada para la función recommendTopProducts.
 * - RecommendTopProductsOutput - El tipo de retorno para la función recommendTopProducts.
 */

export type RecommendTopProductsInput = {
    region: string;
};

export type RecommendTopProductsOutput = {
    products: string[];
};

export async function recommendTopProducts(
    input: RecommendTopProductsInput
): Promise<RecommendTopProductsOutput> {
    const { region } = input;

  // 📌 Reemplazo estático: aquí defines manualmente los productos por región
  const productsByRegion: Record<string, string[]> = {
    'Villavicencio': [
      'Yuca',
      'Plátano',
      'Maíz',
      'Cacao',
      'Café',
      'Arroz',
      'Piña',
      'Papaya',
      'Cítricos',
      'Aguacate',
    ],
    'Bogotá': [
      'Papa',
      'Cebolla larga',
      'Zanahoria',
      'Arveja',
      'Lechuga',
      'Repollo',
      'Tomate',
      'Fresas',
      'Ajo',
      'Cilantro',
    ],
  };

  // 📌 Si la región no está definida, devuelvo una lista genérica
  const defaultProducts = [
    'Maíz',
    'Frijol',
    'Papa',
    'Café',
    'Arroz',
    'Trigo',
    'Sorgo',
    'Banano',
    'Caña de azúcar',
    'Soja',
  ];

  return {
    products: productsByRegion[region] ?? defaultProducts,
  };
}