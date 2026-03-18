const express = require('express');
const app = express();
app.use(express.json());
app.use(express.static('public'));

function getHeuristic(state, size) {
    let dist = 0;
    for (let i = 0; i < state.length; i++) {
        if (state[i] === 0) continue;
        let target = (state[i] - 1 + state.length) % state.length;
        dist += Math.abs(i % size - target % size) + Math.abs(Math.floor(i / size) - Math.floor(target / size));
    }
    return dist;
}

app.post('/solve', (req, res) => {
    const { size, state } = req.body;
    const goalStr = Array.from({length: size * size}, (_, i) => (i + 1) % (size * size)).join(',');
    let pq = [{ state, moves: [], g: 0, f: getHeuristic(state, size) }];
    let visited = new Set([state.join(',')]);

    console.time("Execution Time");

    while (pq.length > 0) {
        pq.sort((a, b) => a.f - b.f);
        let curr = pq.shift();
        
        if (curr.state.join(',') === goalStr) {
            console.log(`\n--- Solved ${size}x${size} Puzzle ---`);
            console.timeEnd("Execution Time");
            console.log("Total Moves:", curr.moves.length);
            console.log("-----------------------------\n");
            
            return res.json({ moves: curr.moves });
        }

        const zero = curr.state.indexOf(0);
        const x = zero % size, y = Math.floor(zero / size);
        const dirs = { UP: [0, -1], DOWN: [0, 1], LEFT: [-1, 0], RIGHT: [1, 0] };

        for (let [dir, [dx, dy]] of Object.entries(dirs)) {
            let nx = x + dx, ny = y + dy;
            if (nx >= 0 && nx < size && ny >= 0 && ny < size) {
                let nextS = [...curr.state];
                let nextIdx = ny * size + nx;
                [nextS[zero], nextS[nextIdx]] = [nextS[nextIdx], nextS[zero]];
                let sStr = nextS.join(',');
                if (!visited.has(sStr)) {
                    visited.add(sStr);
                    pq.push({ state: nextS, moves: [...curr.moves, dir], g: curr.g + 1, f: curr.g + 1 + getHeuristic(nextS, size) });
                }
            }
        }
        if (pq.length > 4000) pq = pq.slice(0, 2000); 
    }
    
    // 3. Just in case it fails to find a solution
    console.log(`\n--- Failed ${size}x${size} Puzzle ---`);
    console.timeEnd("Execution Time");
    console.log("No solution found.");
    console.log("-----------------------------\n");
    res.json({ moves: [] });
});

app.listen(3000, () => console.log("Server running at http://localhost:3000"));