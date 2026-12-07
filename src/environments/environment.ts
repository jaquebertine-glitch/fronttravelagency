/** Environnement de développement : le backend Laravel tourne sur `php artisan serve`. */
export const environment = {
  production: false,
  /** Adresse de l'API Laravel */
  apiUrl: 'http://127.0.0.1:8000/api/v1',
  /**
   * Si l'API est injoignable, le site affiche le catalogue statique (src/app/data)
   * au lieu d'un écran vide. Mettez false pour n'afficher que les données du backend.
   */
  useStaticFallback: true,
};
