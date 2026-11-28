export interface InvoiceQrData {
  sellerName: string;
  vatNumber: string;
  timestamp: string;
  total: string;
  vat: string;
}

/** ZATCA phase-1 TLV, tags 1–5. Length is UTF-8 bytes, not JS characters. */
export function invoiceQrPayload(data: InvoiceQrData): string {
  const values = [data.sellerName, data.vatNumber, data.timestamp, data.total, data.vat];
  return Buffer.concat(values.map((value, index) => {
    const bytes = Buffer.from(value, "utf8");
    const header = Buffer.alloc(2);
    header.writeUInt8(index + 1, 0);
    // writeUInt8 checks the TLV's one-byte length without truncating the seller.
    header.writeUInt8(bytes.length, 1);
    return Buffer.concat([header, bytes]);
  })).toString("base64");
}
