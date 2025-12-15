class TransportGraph {
  constructor() {
    this.stations = new Map(); // name -> index
    this.adjList = [];        // adjacency list
  }

  add_station(name) {
    if (!this.stations.has(name)) {
      this.stations.set(name, this.adjList.length);
      this.adjList.push([]);
    }
  }

  add_route(from, to, weight) {
    const u = this.stations.get(from);
    const v = this.stations.get(to);
    this.adjList[u].push({ to: v, weight });
  }

  // =====================
  // DIJKSTRA
  // =====================
  shortest_path_Dijkstra(start) {
    const n = this.adjList.length;
    const dist = Array(n).fill(Infinity);
    const visited = Array(n).fill(false);

    const startIdx = this.stations.get(start);
    dist[startIdx] = 0;

    for (let i = 0; i < n; i++) {
      let u = -1;
      for (let j = 0; j < n; j++) {
        if (!visited[j] && (u === -1 || dist[j] < dist[u])) {
          u = j;
        }
      }

      if (dist[u] === Infinity) break;
      visited[u] = true;

      for (const edge of this.adjList[u]) {
        if (dist[u] + edge.weight < dist[edge.to]) {
          dist[edge.to] = dist[u] + edge.weight;
        }
      }
    }

    return this._formatDistances(dist);
  }

  // =====================
  // BELLMAN–FORD
  // =====================
  shortest_path_BellmanFord(start) {
    const n = this.adjList.length;
    const dist = Array(n).fill(Infinity);
    const startIdx = this.stations.get(start);
    dist[startIdx] = 0;

    for (let i = 0; i < n - 1; i++) {
      for (let u = 0; u < n; u++) {
        for (const edge of this.adjList[u]) {
          if (dist[u] + edge.weight < dist[edge.to]) {
            dist[edge.to] = dist[u] + edge.weight;
          }
        }
      }
    }

    // Проверка отрицательных циклов
    for (let u = 0; u < n; u++) {
      for (const edge of this.adjList[u]) {
        if (dist[u] + edge.weight < dist[edge.to]) {
          throw new Error("Обнаружен отрицательный цикл");
        }
      }
    }

    return this._formatDistances(dist);
  }

  // =====================
  // FLOYD–WARSHALL
  // =====================
  all_pairs_shortest_paths_FloydWarshall() {
    const n = this.adjList.length;
    const dist = Array.from({ length: n }, () =>
      Array(n).fill(Infinity)
    );

    for (let i = 0; i < n; i++) dist[i][i] = 0;

    for (let u = 0; u < n; u++) {
      for (const edge of this.adjList[u]) {
        dist[u][edge.to] = edge.weight;
      }
    }

    for (let k = 0; k < n; k++) {
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          if (dist[i][k] + dist[k][j] < dist[i][j]) {
            dist[i][j] = dist[i][k] + dist[k][j];
          }
        }
      }
    }

    return dist;
  }

  _formatDistances(dist) {
    const result = {};
    for (const [name, idx] of this.stations.entries()) {
      result[name] = dist[idx];
    }
    return result;
  }
}




class NetworkOptimizer {
  constructor(stations, edges) {
    this.stations = stations;
    this.edges = edges;
  }

  // =====================
  // KRUSKAL
  // =====================
  minimum_spanning_tree_Kruskal() {
    const parent = {};
    this.stations.forEach(s => parent[s] = s);

    const find = x => parent[x] === x ? x : parent[x] = find(parent[x]);
    const union = (a, b) => parent[find(a)] = find(b);

    const sorted = [...this.edges].sort((a, b) => a.weight - b.weight);
    const mst = [];
    let total = 0;

    for (const { from, to, weight } of sorted) {
      if (find(from) !== find(to)) {
        union(from, to);
        mst.push([from, to, weight]);
        total += weight;
      }
    }

    return { mst, total };
  }

  // =====================
  // PRIM
  // =====================
  minimum_spanning_tree_Prim(start) {
    const visited = new Set([start]);
    const mst = [];
    let total = 0;

    while (visited.size < this.stations.length) {
      let minEdge = null;

      for (const edge of this.edges) {
        const cond =
          (visited.has(edge.from) && !visited.has(edge.to)) ||
          (visited.has(edge.to) && !visited.has(edge.from));

        if (cond && (!minEdge || edge.weight < minEdge.weight)) {
          minEdge = edge;
        }
      }

      if (!minEdge) break;

      mst.push([minEdge.from, minEdge.to, minEdge.weight]);
      total += minEdge.weight;
      visited.add(minEdge.from);
      visited.add(minEdge.to);
    }

    return { mst, total };
  }
}


