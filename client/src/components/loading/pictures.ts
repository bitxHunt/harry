const files = import.meta.glob<string>("../../assets/art/card/*.webp", { eager: true, import: "default" });

/** The brush pictures of the loading card are numbered card-01 to card-34. */
export const cardPicture = (number: number) => files[`../../assets/art/card/card-${String(number).padStart(2, "0")}.webp`];
