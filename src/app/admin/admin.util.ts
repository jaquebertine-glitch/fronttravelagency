/** Montant en euros : 204 → « 204 € » ; absent → « — » */
export function eur(value: number | null | undefined): string {
  return value === null || value === undefined ? '—' : `${new Intl.NumberFormat('fr-FR').format(value)} €`;
}

/** Texte → identifiant d'URL : « Tour du Nord » → « tour-du-nord » */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Message lisible pour une erreur de l'API (validation 422 : liste des messages). */
export function errorMessages(fields: Record<string, string[]>): string[] {
  return Object.values(fields).flat();
}
