export interface ZipEntry {
    name: string
    data: Uint8Array
}

// Precompute IEEE 802.3 CRC-32 lookup table
const CRC32_TABLE = new Uint32Array(256)
for (let i = 0; i < 256; i++) {
    let c = i
    for (let j = 0; j < 8; j++) {
        c = (c & 1) !== 0 ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1)
    }
    CRC32_TABLE[i] = c >>> 0
}

export function crc32(data: Uint8Array): number {
    let crc = 0xFFFFFFFF
    for (let i = 0; i < data.length; i++) {
        crc = CRC32_TABLE[(crc ^ data[i]) & 0xFF] ^ (crc >>> 8)
    }
    return (crc ^ 0xFFFFFFFF) >>> 0
}

function getDosDateTime(date: Date = new Date()): { dosTime: number; dosDate: number } {
    const year = Math.max(1980, date.getFullYear())
    const dosTime = ((date.getHours() & 0x1F) << 11) |
        ((date.getMinutes() & 0x3F) << 5) |
        ((Math.floor(date.getSeconds() / 2)) & 0x1F)
    const dosDate = (((year - 1980) & 0x7F) << 9) |
        (((date.getMonth() + 1) & 0x0F) << 5) |
        (date.getDate() & 0x1F)
    return { dosTime, dosDate }
}

/**
 * Pure TypeScript PKZIP STORE (method 0) archive builder.
 * Zero dependencies — ideal for already-compressed PNG assets.
 */
export function createZipBytes(entries: ZipEntry[]): Uint8Array {
    const encoder = new TextEncoder()
    const { dosTime, dosDate } = getDosDateTime()

    const localChunks: Uint8Array[] = []
    const centralChunks: Uint8Array[] = []
    let offset = 0

    for (const entry of entries) {
        const nameBytes = encoder.encode(entry.name)
        const data = entry.data
        const checksum = crc32(data)
        const size = data.byteLength

        // Local File Header (30 bytes + filename)
        const localHeader = new Uint8Array(30 + nameBytes.length)
        const lv = new DataView(localHeader.buffer)
        lv.setUint32(0, 0x04034B50, true) // Local file header signature
        lv.setUint16(4, 20, true)         // Version needed to extract (2.0)
        lv.setUint16(6, 0x0800, true)     // General purpose bit flag (UTF-8 filename)
        lv.setUint16(8, 0, true)          // Compression method: STORE (0)
        lv.setUint16(10, dosTime, true)   // Last mod file time
        lv.setUint16(12, dosDate, true)   // Last mod file date
        lv.setUint32(14, checksum, true)  // CRC-32
        lv.setUint32(18, size, true)      // Compressed size
        lv.setUint32(22, size, true)      // Uncompressed size
        lv.setUint16(26, nameBytes.length, true) // File name length
        lv.setUint16(28, 0, true)         // Extra field length
        localHeader.set(nameBytes, 30)

        localChunks.push(localHeader, data)

        // Central Directory File Header (46 bytes + filename)
        const centralHeader = new Uint8Array(46 + nameBytes.length)
        const cv = new DataView(centralHeader.buffer)
        cv.setUint32(0, 0x02014B50, true) // Central directory signature
        cv.setUint16(4, 20, true)         // Version made by
        cv.setUint16(6, 20, true)         // Version needed to extract
        cv.setUint16(8, 0x0800, true)     // General purpose bit flag (UTF-8)
        cv.setUint16(10, 0, true)         // Compression method: STORE (0)
        cv.setUint16(12, dosTime, true)   // Last mod file time
        cv.setUint16(14, dosDate, true)   // Last mod file date
        cv.setUint32(16, checksum, true)  // CRC-32
        cv.setUint32(20, size, true)      // Compressed size
        cv.setUint32(24, size, true)      // Uncompressed size
        cv.setUint16(28, nameBytes.length, true) // File name length
        cv.setUint16(30, 0, true)         // Extra field length
        cv.setUint16(32, 0, true)         // File comment length
        cv.setUint16(34, 0, true)         // Disk number start
        cv.setUint16(36, 0, true)         // Internal file attributes
        cv.setUint32(38, 0, true)         // External file attributes
        cv.setUint32(42, offset, true)    // Relative offset of local header
        centralHeader.set(nameBytes, 46)

        centralChunks.push(centralHeader)
        offset += localHeader.byteLength + size
    }

    const centralDirOffset = offset
    let centralDirSize = 0
    for (const chunk of centralChunks) {
        centralDirSize += chunk.byteLength
    }

    // End of Central Directory Record (22 bytes)
    const eocd = new Uint8Array(22)
    const ev = new DataView(eocd.buffer)
    ev.setUint32(0, 0x06054B50, true)            // EOCD signature
    ev.setUint16(4, 0, true)                     // Number of this disk
    ev.setUint16(6, 0, true)                     // Disk where central directory starts
    ev.setUint16(8, entries.length, true)        // Total entries on this disk
    ev.setUint16(10, entries.length, true)       // Total entries in central directory
    ev.setUint32(12, centralDirSize, true)       // Size of central directory
    ev.setUint32(16, centralDirOffset, true)     // Offset of central directory
    ev.setUint16(20, 0, true)                    // ZIP file comment length

    const totalSize = centralDirOffset + centralDirSize + eocd.byteLength
    const output = new Uint8Array(totalSize)
    let writePos = 0

    for (const chunk of localChunks) {
        output.set(chunk, writePos)
        writePos += chunk.byteLength
    }
    for (const chunk of centralChunks) {
        output.set(chunk, writePos)
        writePos += chunk.byteLength
    }
    output.set(eocd, writePos)

    return output
}

export function createZipBlob(entries: ZipEntry[]): Blob {
    const bytes = createZipBytes(entries)
    return new Blob([bytes.buffer as ArrayBuffer], { type: 'application/zip' })
}
