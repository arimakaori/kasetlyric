/** Pemuat analyzer UniDic untuk lingkungan Node (test & evaluasi). */

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import init, { loadDictionaryFromBytes, TokenizerBuilder } from "lindera-wasm";
import type { TokenizerMirip } from "../../src/lib/romaji/jepang";

const AKAR = process.cwd();
const FOLDER_KAMUS = join(AKAR, ".kamus", "unidic");

let janji: Promise<TokenizerMirip> | null = null;

async function baca(nama: string): Promise<Uint8Array> {
  return readFile(join(FOLDER_KAMUS, nama));
}

async function buat(): Promise<TokenizerMirip> {
  await init({
    module_or_path: await readFile(
      join(AKAR, "node_modules", "lindera-wasm", "lindera_wasm_bg.wasm"),
    ),
  });

  const kamus = loadDictionaryFromBytes(
    await baca("metadata.json"),
    await baca("dict.trie"),
    await baca("dict.valsidx"),
    await baca("dict.vals"),
    await baca("dict.wordsidx"),
    await baca("dict.words"),
    await baca("matrix.mtx"),
    await baca("char_def.bin"),
    await baca("unk.bin"),
  );

  const tokenizer = new TokenizerBuilder().setDictionaryInstance(kamus).build();
  return {
    tokenize: (teks: string) => tokenizer.tokenize(teks) as TokenMirip[],
  };
}

/** Tokenizer bersama; kamus dimuat sekali per proses test. */
export function tokenizerUniDic(): Promise<TokenizerMirip> {
  janji ??= buat();
  return janji;
}
