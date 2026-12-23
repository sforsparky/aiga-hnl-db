/** Text as the winners search compares it: "hawaii's" and "Hawai‘i’s" come out the same. */
export const fold = (text: string) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f‘’ʻ'`]/g, '');
