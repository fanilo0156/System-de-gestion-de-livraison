class PriorityQueue {
  constructor() {
    this.heap = [];
  }

  //  parent index

  
  getParentIndex(i) {
    return Math.floor((i - 1) / 2);
  }

  //  left child
  getLeftChildIndex(i) {
    return 2 * i + 1;
  }

  //  right child
  getRightChildIndex(i) {
    return 2 * i + 2;
  }

  //  swap
  swap(i, j) {
    [this.heap[i], this.heap[j]] = [this.heap[j], this.heap[i]];
  }

  //  INSERT
  insert(item) {
    this.heap.push(item);
    this.heapifyUp();
  }

  //  heapify up
  heapifyUp() {
    let index = this.heap.length - 1;

    while (
      index > 0 &&
      this.heap[this.getParentIndex(index)].score < this.heap[index].score
    ) {
      this.swap(index, this.getParentIndex(index));
      index = this.getParentIndex(index);
    }
  }

  //  EXTRACT MAX
  extractMax() {
    if (this.heap.length === 0) return null;

    if (this.heap.length === 1) {
      return this.heap.pop();
    }

    const max = this.heap[0];
    this.heap[0] = this.heap.pop();

    this.heapifyDown();
    return max;
  }

  //  heapify down
  heapifyDown() {
    let index = 0;

    while (this.getLeftChildIndex(index) < this.heap.length) {
      let largerChildIndex = this.getLeftChildIndex(index);

      const rightChildIndex = this.getRightChildIndex(index);

      if (
        rightChildIndex < this.heap.length &&
        this.heap[rightChildIndex].score >
          this.heap[largerChildIndex].score
      ) {
        largerChildIndex = rightChildIndex;
      }

      if (this.heap[index].score >= this.heap[largerChildIndex].score) {
        break;
      }

      this.swap(index, largerChildIndex);
      index = largerChildIndex;
    }
  }
}

module.exports = PriorityQueue;