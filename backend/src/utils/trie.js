// Structure avancée : Trie / arbre préfixe pour recherche textuelle rapide

class TrieNode {
  constructor() {
    this.children = {};
    this.payloads = [];
    this.isEndOfWord = false;
  }
}

class Trie {
  constructor() {
    this.root = new TrieNode();
  }

  normalizeText(text) {
    return String(text || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  getPayloadKey(payload, fallbackIndex) {
    return String(
      payload?.idlivraison ||
        payload?.idLivraison ||
        payload?.id ||
        fallbackIndex ||
        JSON.stringify(payload)
    );
  }

  insert(word, payload) {
    const normalizedWord = this.normalizeText(word);

    if (!normalizedWord) return;

    let currentNode = this.root;

    for (const char of normalizedWord) {
      if (!currentNode.children[char]) {
        currentNode.children[char] = new TrieNode();
      }

      currentNode = currentNode.children[char];
    }

    currentNode.isEndOfWord = true;

    const payloadKey = this.getPayloadKey(payload);

    const alreadyExists = currentNode.payloads.some(
      (item) => this.getPayloadKey(item) === payloadKey
    );

    if (!alreadyExists) {
      currentNode.payloads.push(payload);
    }
  }

  collectPayloads(node, results) {
    for (const payload of node.payloads) {
      results.push(payload);
    }

    Object.values(node.children).forEach((childNode) => {
      this.collectPayloads(childNode, results);
    });
  }

  searchPrefix(prefix) {
    const normalizedPrefix = this.normalizeText(prefix);

    if (!normalizedPrefix) return [];

    let currentNode = this.root;

    for (const char of normalizedPrefix) {
      if (!currentNode.children[char]) {
        return [];
      }

      currentNode = currentNode.children[char];
    }

    const results = [];
    this.collectPayloads(currentNode, results);

    const unique = new Map();

    results.forEach((payload, index) => {
      const key = this.getPayloadKey(payload, index);
      if (!unique.has(key)) {
        unique.set(key, payload);
      }
    });

    return Array.from(unique.values());
  }
}

module.exports = {
  TrieNode,
  Trie,
};