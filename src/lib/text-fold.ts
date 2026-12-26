/** Büyük/küçük harf ve aksan farkını kaldırır: "İLETİŞİM", "iletişim" -> "iletisim". */
export function foldText(text: string): string {
    return text
        .toLocaleLowerCase("tr-TR")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/ı/g, "i")
        .normalize("NFC");
}
