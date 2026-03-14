
const style = document.createElement('style');
    style.textContent = `
        table {
            border-collapse: collapse;
        }
        td {
            border: 1px solid black;
            padding: 5px;
        }
    `;
    document.head.appendChild(style);

const createTable = (w,h) => {
    let table = [];
    for(let i = 0; i < h; i++){
        table.push(new Array(w).fill(0));
    }
    return table;
};

const renderTable = (t, title = '') => {
    const tableElement = document.createElement('table');
    
    if (title) {
        const captionElement = document.createElement('caption');
        captionElement.textContent = title;
        tableElement.appendChild(captionElement);
    }

    t.forEach(row => {
        const rowElement = document.createElement('tr');
        row.forEach(cell => {
            const cellElement = document.createElement('td');
            cellElement.textContent = cell;
            rowElement.appendChild(cellElement);
        });
        tableElement.appendChild(rowElement);
    });
    document.body.appendChild(tableElement);
}

const coords = (t) => {
    let newTable = [];
    for (let i = 0; i < t.length; i++) {
        let newRow = [];
        for (let j = 0; j < t[i].length; j++) {
            newRow.push([j, t.length - 1 - i]);
        }
        newTable.push(newRow);
    }
    return newTable;
}

const thresh = (tab, thr) => {
    return tab.map((row, i) => row.map((cell, j) => cell[1] > thr[i][j] ? 1 : 0));
}

const sub = (tab1, tab2) => {
    return tab1.map((row, i) => row.map((cell, j) => cell - tab2[i][j]));
}

const add = (tab1, tab2) => {
    return tab1.map((row, i) => row.map((cell, j) => cell + tab2[i][j]));
}

function main(){
    
    let test = createTable(20,20);
    renderTable(test, "Empty");
    let coord = coords(test);
    renderTable(coord, "Coordinates");
    let res = [test[0].length, test.length];
    let uv = coord.map(row => row.map(([x, y]) => [x / res[0], y / res[1]]));
    renderTable(uv, "UV");
    let y = uv.map(row => row.map(([x, y]) => x)); // y = x
    // let y = uv.map(row => row.map(([x, y]) => x**2)); // y = x^2
    renderTable(y, "Y = X");
    let line = thresh(uv, y);
    renderTable(line, "Threshold Y = X");

    let constantValue = -0.08;
    let constantTable = createTable(res[0], res[1]).map(row => row.map(() => constantValue));
    let y2 = add(y, constantTable);

    let line2 = thresh(uv, y2);
    renderTable(line2, "Threshold Y = X + 0.05");
    let line3 = sub(line2, line);
    renderTable(line3, "Difference");

    
}

main();