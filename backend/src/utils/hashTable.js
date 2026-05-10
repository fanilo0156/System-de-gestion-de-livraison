// Structure avancée : table de hachage avec gestion des collisions par chaînage

class HashTable {
  constructor(size = 53) {
    this.size = Math.max(1, size);
    this.buckets = Array.from({ length: this.size }, () => []);
  }

  normalizeKey(key) {
    return String(key);
  }

  hash(key) {
    const normalizedKey = this.normalizeKey(key);
    let hashValue = 0;

    for (let i = 0; i < normalizedKey.length; i++) {
      hashValue = (hashValue * 31 + normalizedKey.charCodeAt(i)) % this.size;
    }

    return hashValue;
  }

  set(key, value) {
    const normalizedKey = this.normalizeKey(key);
    const index = this.hash(normalizedKey);
    const bucket = this.buckets[index];

    const existingItem = bucket.find((item) => item.key === normalizedKey);

    if (existingItem) {
      existingItem.value = value;
      return;
    }

    bucket.push({ key: normalizedKey, value });
  }

  get(key) {
    const normalizedKey = this.normalizeKey(key);
    const index = this.hash(normalizedKey);
    const bucket = this.buckets[index];

    const item = bucket.find((entry) => entry.key === normalizedKey);

    return item ? item.value : undefined;
  }

  has(key) {
    return this.get(key) !== undefined;
  }

  keys() {
    return this.buckets.flat().map((item) => item.key);
  }

  values() {
    return this.buckets.flat().map((item) => item.value);
  }
}

module.exports = HashTable;