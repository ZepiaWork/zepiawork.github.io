// @ts-expect-error kuromoji is a CommonJS library without bundled TS definitions
import DynamicDictionaries from 'kuromoji/src/dict/DynamicDictionaries.js'
// @ts-expect-error kuromoji is a CommonJS library without bundled TS definitions
import Tokenizer from 'kuromoji/src/Tokenizer.js'

export interface AnalyzerOptions {
    dictPath?: string
}

export interface RawToken {
    surface_form: string
    pos: string
    pos_detail_1: string
    pos_detail_2: string
    pos_detail_3: string
    conjugated_type: string
    conjugated_form: string
    basic_form: string
    reading?: string
    pronunciation?: string
    word_id?: number
    word_type?: string
    word_position?: number
    verbose?: Record<string, unknown>
}

async function decompressGzip(arrayBuffer: ArrayBuffer): Promise<ArrayBuffer> {
    if (typeof DecompressionStream !== 'undefined') {
        const ds = new DecompressionStream('gzip')
        const stream = new Response(arrayBuffer).body!.pipeThrough(ds)
        return await new Response(stream).arrayBuffer()
    }
    throw new Error('DecompressionStream is not supported in this browser environment.')
}

async function loadArrayBuffer(url: string): Promise<ArrayBuffer> {
    const response = await fetch(url)
    if (!response.ok) {
        throw new Error(`Failed to load dictionary file: ${url} (HTTP ${response.status})`)
    }
    const gzBuffer = await response.arrayBuffer()
    return await decompressGzip(gzBuffer)
}

/**
 * Modern ESM-compatible Kuromoji Analyzer for Kuroshiro.
 * Replaces the legacy `kuroshiro-analyzer-kuromoji` which relies on outdated `zlibjs`
 * that causes "Cannot use 'in' operator to search for 'Zlib' in undefined" in modern bundlers.
 */
export class KuromojiAnalyzer {
    private _dictPath: string
    private _tokenizer: any = null

    constructor(options: AnalyzerOptions = {}) {
        this._dictPath = options.dictPath || 'https://cdn.jsdelivr.net/npm/kuromoji@0.1.2/dict'
        if (!this._dictPath.endsWith('/')) {
            this._dictPath += '/'
        }
    }

    async init(): Promise<void> {
        if (this._tokenizer != null) {
            throw new Error('This analyzer has already been initialized.')
        }

        const dictPath = this._dictPath
        const dic: any = new DynamicDictionaries()

        // 1. Load Trie (base.dat.gz & check.dat.gz)
        const [baseBuffer, checkBuffer] = await Promise.all([
            loadArrayBuffer(`${dictPath}base.dat.gz`),
            loadArrayBuffer(`${dictPath}check.dat.gz`)
        ])
        dic.loadTrie(new Int32Array(baseBuffer), new Int32Array(checkBuffer))

        // 2. Load Token info dictionaries (tid.dat.gz, tid_pos.dat.gz, tid_map.dat.gz)
        const [tidBuffer, tidPosBuffer, tidMapBuffer] = await Promise.all([
            loadArrayBuffer(`${dictPath}tid.dat.gz`),
            loadArrayBuffer(`${dictPath}tid_pos.dat.gz`),
            loadArrayBuffer(`${dictPath}tid_map.dat.gz`)
        ])
        dic.loadTokenInfoDictionaries(
            new Uint8Array(tidBuffer),
            new Uint8Array(tidPosBuffer),
            new Uint8Array(tidMapBuffer)
        )

        // 3. Load Connection cost matrix (cc.dat.gz)
        const ccBuffer = await loadArrayBuffer(`${dictPath}cc.dat.gz`)
        dic.loadConnectionCosts(new Int16Array(ccBuffer))

        // 4. Load Unknown dictionaries
        const [unkBuffer, unkPosBuffer, unkMapBuffer, unkCharBuffer, unkCompatBuffer, unkInvokeBuffer] = await Promise.all([
            loadArrayBuffer(`${dictPath}unk.dat.gz`),
            loadArrayBuffer(`${dictPath}unk_pos.dat.gz`),
            loadArrayBuffer(`${dictPath}unk_map.dat.gz`),
            loadArrayBuffer(`${dictPath}unk_char.dat.gz`),
            loadArrayBuffer(`${dictPath}unk_compat.dat.gz`),
            loadArrayBuffer(`${dictPath}unk_invoke.dat.gz`)
        ])
        dic.loadUnknownDictionaries(
            new Uint8Array(unkBuffer),
            new Uint8Array(unkPosBuffer),
            new Uint8Array(unkMapBuffer),
            new Uint8Array(unkCharBuffer),
            new Uint32Array(unkCompatBuffer),
            new Uint8Array(unkInvokeBuffer)
        )

        this._tokenizer = new Tokenizer(dic)
    }

    parse(str = ''): Promise<RawToken[]> {
        return new Promise((resolve) => {
            if (!this._tokenizer) {
                throw new Error('Analyzer is not initialized.')
            }
            if (str.trim() === '') {
                return resolve([])
            }
            const result: RawToken[] = this._tokenizer.tokenize(str)
            for (let i = 0; i < result.length; i++) {
                const token = result[i]
                token.verbose = {
                    word_id: token.word_id,
                    word_type: token.word_type,
                    word_position: token.word_position
                }
                delete token.word_id
                delete token.word_type
                delete token.word_position
            }
            resolve(result)
        })
    }
}

export default KuromojiAnalyzer
