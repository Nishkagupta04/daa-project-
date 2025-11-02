document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const generateArrayBtn = document.getElementById('generate-array-btn');
    const sortBtn = document.getElementById('sort-btn');
    const sizeSlider = document.getElementById('size-slider');
    const speedSlider = document.getElementById('speed-slider');
    const algorithmSelect = document.getElementById('algorithm-select');
    const barsContainer = document.getElementById('bars-container');
    const algoInfo = document.getElementById('algo-info');
    const timeComplexity = document.getElementById('time-complexity');
    const comparisonsSpan = document.getElementById('comparisons');
    const swapsSpan = document.getElementById('swaps');

    // State
    let array = [];
    let isSorting = false;
    let sortingSpeed = 50;
    let arraySize = 50;
    let comparisons = 0;
    let swaps = 0;

    // Algorithm Info Map
    const algoDetails = {
        bubble: { info: "Bubble Sort repeatedly steps through the list, compares adjacent elements and swaps them if they are in the wrong order.", complexity: "O(n²)" },
        selection: { info: "Selection Sort divides the input list into two parts: a sorted sublist and an unsorted sublist. It repeatedly finds the minimum element from the unsorted part and moves it to the sorted part.", complexity: "O(n²)" },
        insertion: { info: "Insertion Sort builds the final sorted array one item at a time. It iterates through an input array and removes one element, finds its correct position, and inserts it there.", complexity: "O(n²)" },
        merge: { info: "Merge Sort is a divide-and-conquer algorithm. It divides the array into two halves, sorts them recursively, and then merges the sorted halves.", complexity: "O(n log n)" },
        quick: { info: "Quick Sort is a highly efficient divide-and-conquer algorithm. It works by selecting a 'pivot' element and partitioning the other elements into two sub-arrays.", complexity: "O(n log n) Average" },
        heap: { info: "Heap Sort is a comparison-based sorting technique based on a Binary Heap data structure. It's similar to selection sort where we first find the maximum element and place it at the end.", complexity: "O(n log n)" }
    };

    // --- Event Listeners ---
    generateArrayBtn.addEventListener('click', () => createNewArray(arraySize));
    sortBtn.addEventListener('click', startSort);
    sizeSlider.addEventListener('input', (e) => updateArraySize(e.target.value));
    speedSlider.addEventListener('input', (e) => updateSpeed(e.target.value));
    algorithmSelect.addEventListener('change', updateAlgorithmInfo);
    
    // --- Core Functions ---
    function createNewArray(size) {
        if (isSorting) return;
        array = [];
        for (let i = 0; i < size; i++) {
            array.push(Math.floor(Math.random() * 100) + 5);
        }
        renderBars();
        resetStats();
    }

    function renderBars() {
        barsContainer.innerHTML = '';
        array.forEach(value => {
            const bar = document.createElement('div');
            bar.classList.add('bar');
            bar.style.height = `${value}%`;
            barsContainer.appendChild(bar);
        });
    }

    function updateArraySize(newSize) {
        arraySize = newSize;
        createNewArray(arraySize);
    }
    
    function updateSpeed(newSpeed) {
        // Invert the slider value to make higher values faster
        sortingSpeed = 101 - newSpeed;
    }

    function updateAlgorithmInfo() {
        const selectedAlgo = algorithmSelect.value;
        algoInfo.textContent = algoDetails[selectedAlgo].info;
        timeComplexity.textContent = algoDetails[selectedAlgo].complexity;
    }

    function resetStats() {
        comparisons = 0;
        swaps = 0;
        updateStats();
    }

    function updateStats() {
        comparisonsSpan.textContent = comparisons;
        swapsSpan.textContent = swaps;
    }

    function disableControls() {
        sortBtn.disabled = true;
        generateArrayBtn.disabled = true;
        sizeSlider.disabled = true;
        algorithmSelect.disabled = true;
    }

    function enableControls() {
        sortBtn.disabled = false;
        generateArrayBtn.disabled = false;
        sizeSlider.disabled = false;
        algorithmSelect.disabled = false;
    }

    async function startSort() {
        if (isSorting) return;
        isSorting = true;
        disableControls();
        resetStats();
        
        const selectedAlgorithm = algorithmSelect.value;
        switch (selectedAlgorithm) {
            case 'bubble':
                await bubbleSort();
                break;
            case 'selection':
                await selectionSort();
                break;
            case 'insertion':
                await insertionSort();
                break;
            case 'merge':
                await mergeSort(0, array.length - 1);
                break;
            case 'quick':
                await quickSort(0, array.length - 1);
                break;
            case 'heap':
                await heapSort();
                break;
        }
        
        await finishAnimation();
        isSorting = false;
        enableControls();
    }

    async function finishAnimation() {
        const bars = document.getElementsByClassName('bar');
        for (let i = 0; i < bars.length; i++) {
            bars[i].style.backgroundColor = 'var(--bar-sorted-color)';
            await sleep(10);
        }
    }

    // --- Helper Functions for Visualization ---
    const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

    async function swap(i, j) {
        swaps++;
        updateStats();
        [array[i], array[j]] = [array[j], array[i]];
        const bars = document.getElementsByClassName('bar');
        const height1 = bars[i].style.height;
        const height2 = bars[j].style.height;
        bars[i].style.height = height2;
        bars[j].style.height = height1;
    }

    // --- Sorting Algorithms ---
    async function bubbleSort() {
        const n = array.length;
        const bars = document.getElementsByClassName('bar');
        for (let i = 0; i < n - 1; i++) {
            for (let j = 0; j < n - i - 1; j++) {
                if (!isSorting) return; // Allow stopping
                bars[j].style.backgroundColor = 'var(--bar-compare-color)';
                bars[j + 1].style.backgroundColor = 'var(--bar-compare-color)';
                await sleep(sortingSpeed);
                comparisons++;
                updateStats();
                if (array[j] > array[j + 1]) {
                    bars[j].style.backgroundColor = 'var(--bar-swap-color)';
                    bars[j + 1].style.backgroundColor = 'var(--bar-swap-color)';
                    await sleep(sortingSpeed);
                    await swap(j, j + 1);
                }
                bars[j].style.backgroundColor = 'var(--bar-default-color)';
                bars[j + 1].style.backgroundColor = 'var(--bar-default-color)';
            }
            bars[n - 1 - i].style.backgroundColor = 'var(--bar-sorted-color)';
        }
        bars[0].style.backgroundColor = 'var(--bar-sorted-color)';
    }

    async function selectionSort() {
        const n = array.length;
        const bars = document.getElementsByClassName('bar');
        for (let i = 0; i < n - 1; i++) {
            let min_idx = i;
            bars[i].style.backgroundColor = 'var(--bar-swap-color)';
            for (let j = i + 1; j < n; j++) {
                if (!isSorting) return;
                bars[j].style.backgroundColor = 'var(--bar-compare-color)';
                await sleep(sortingSpeed);
                comparisons++;
                updateStats();
                if (array[j] < array[min_idx]) {
                    if (min_idx !== i) {
                        bars[min_idx].style.backgroundColor = 'var(--bar-default-color)';
                    }
                    min_idx = j;
                    bars[min_idx].style.backgroundColor = 'var(--bar-swap-color)';
                } else {
                    bars[j].style.backgroundColor = 'var(--bar-default-color)';
                }
            }
            await sleep(sortingSpeed);
            if (min_idx !== i) {
                await swap(i, min_idx);
            }
            bars[min_idx].style.backgroundColor = 'var(--bar-default-color)';
            bars[i].style.backgroundColor = 'var(--bar-sorted-color)';
        }
        bars[n - 1].style.backgroundColor = 'var(--bar-sorted-color)';
    }

    async function insertionSort() {
        const n = array.length;
        const bars = document.getElementsByClassName('bar');
        bars[0].style.backgroundColor = 'var(--bar-sorted-color)';
        for (let i = 1; i < n; i++) {
            if (!isSorting) return;
            let key = array[i];
            let j = i - 1;
            bars[i].style.backgroundColor = 'var(--bar-compare-color)';
            await sleep(sortingSpeed);

            while (j >= 0 && array[j] > key) {
                comparisons++;
                updateStats();
                bars[j].style.backgroundColor = 'var(--bar-compare-color)';
                array[j + 1] = array[j];
                bars[j + 1].style.height = `${array[j]}%`;
                swaps++;
                updateStats();
                j = j - 1;
                await sleep(sortingSpeed);
                for(let k = i; k >= 0; k--){
                    bars[k].style.backgroundColor = 'var(--bar-sorted-color)';
                }
            }
            array[j + 1] = key;
            bars[j + 1].style.height = `${key}%`;
            await sleep(sortingSpeed);
            for(let k = i; k >= 0; k--){
                 bars[k].style.backgroundColor = 'var(--bar-sorted-color)';
            }
        }
    }

    async function mergeSort(l, r) {
        if (l >= r) return;
        const m = l + Math.floor((r - l) / 2);
        await mergeSort(l, m);
        await mergeSort(m + 1, r);
        await merge(l, m, r);
    }
    
    async function merge(l, m, r) {
        const n1 = m - l + 1;
        const n2 = r - m;
        let L = new Array(n1);
        let R = new Array(n2);
        const bars = document.getElementsByClassName('bar');

        for (let i = 0; i < n1; i++) L[i] = array[l + i];
        for (let j = 0; j < n2; j++) R[j] = array[m + 1 + j];

        let i = 0, j = 0, k = l;
        while (i < n1 && j < n2) {
            if (!isSorting) return;
            comparisons++;
            updateStats();
            bars[l+i].style.backgroundColor = 'var(--bar-compare-color)';
            bars[m+1+j].style.backgroundColor = 'var(--bar-compare-color)';
            await sleep(sortingSpeed);

            if (L[i] <= R[j]) {
                array[k] = L[i];
                bars[k].style.height = `${L[i]}%`;
                i++;
            } else {
                array[k] = R[j];
                bars[k].style.height = `${R[j]}%`;
                j++;
            }
            swaps++; // Represents merge operation
            updateStats();
            bars[k].style.backgroundColor = 'var(--bar-sorted-color)';
            k++;
        }
        while (i < n1) {
             if (!isSorting) return;
            array[k] = L[i];
            bars[k].style.height = `${L[i]}%`;
            bars[k].style.backgroundColor = 'var(--bar-sorted-color)';
            i++; k++;
        }
        while (j < n2) {
             if (!isSorting) return;
            array[k] = R[j];
            bars[k].style.height = `${R[j]}%`;
            bars[k].style.backgroundColor = 'var(--bar-sorted-color)';
            j++; k++;
        }
    }

    async function quickSort(low, high) {
        if (low < high) {
            let pi = await partition(low, high);
            await quickSort(low, pi - 1);
            await quickSort(pi + 1, high);
        }
    }

    async function partition(low, high) {
        const bars = document.getElementsByClassName('bar');
        let pivot = array[high];
        let i = low - 1;
        bars[high].style.backgroundColor = 'var(--bar-swap-color)'; // Pivot color

        for (let j = low; j < high; j++) {
            if (!isSorting) return;
            bars[j].style.backgroundColor = 'var(--bar-compare-color)';
            await sleep(sortingSpeed);
            comparisons++;
            updateStats();
            if (array[j] < pivot) {
                i++;
                await swap(i, j);
                bars[i].style.backgroundColor = 'var(--bar-default-color)';
            }
            bars[j].style.backgroundColor = 'var(--bar-default-color)';
        }
        await swap(i + 1, high);
        bars[high].style.backgroundColor = 'var(--bar-default-color)';
        bars[i+1].style.backgroundColor = 'var(--bar-sorted-color)';
        return i + 1;
    }

    async function heapSort() {
        const n = array.length;
        for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
            await heapify(n, i);
        }
        for (let i = n - 1; i > 0; i--) {
            if (!isSorting) return;
            await swap(0, i);
            const bars = document.getElementsByClassName('bar');
            bars[i].style.backgroundColor = 'var(--bar-sorted-color)';
            await heapify(i, 0);
        }
        const bars = document.getElementsByClassName('bar');
        bars[0].style.backgroundColor = 'var(--bar-sorted-color)';
    }

    async function heapify(n, i) {
        let largest = i;
        const l = 2 * i + 1;
        const r = 2 * i + 2;
        const bars = document.getElementsByClassName('bar');

        if (l < n) {
            comparisons++; updateStats();
            bars[l].style.backgroundColor = 'var(--bar-compare-color)';
        }
        if (r < n) {
            bars[r].style.backgroundColor = 'var(--bar-compare-color)';
        }
        bars[i].style.backgroundColor = 'var(--bar-swap-color)';
        await sleep(sortingSpeed);
        
        if (l < n && array[l] > array[largest]) largest = l;
        if (r < n && array[r] > array[largest]) largest = r;

        if (l < n) bars[l].style.backgroundColor = 'var(--bar-default-color)';
        if (r < n) bars[r].style.backgroundColor = 'var(--bar-default-color)';
        bars[i].style.backgroundColor = 'var(--bar-default-color)';

        if (largest !== i) {
            await swap(i, largest);
            await heapify(n, largest);
        }
    }

    // Initial setup
    createNewArray(arraySize);
    updateAlgorithmInfo();
});