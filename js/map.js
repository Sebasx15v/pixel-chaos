
export const MAP_WIDTH = 3200;
export const MAP_HEIGHT = 2240;

export const SPAWN_POINT = {
  x: 1580,
  y: 780
};

// =====================================
// CARACTERÍSTICAS DE LOS EDIFICIOS
// =====================================

const STYLES = {
  office: {
    wall: '#76877b',
    roof: '#394e43',
    trim: '#a9bda2'
  },

  shop: {
    wall: '#a17b58',
    roof: '#654b39',
    trim: '#d0ae79'
  },

  apartment: {
    wall: '#7b898c',
    roof: '#455b60',
    trim: '#a9c0bb'
  },

  industrial: {
    wall: '#73766c',
    roof: '#474d49',
    trim: '#b3a96e'
  },

  house: {
    wall: '#a18d70',
    roof: '#765c48',
    trim: '#d0b58b'
  },

  civic: {
    wall: '#899b85',
    roof: '#536d57',
    trim: '#c0d0a9'
  }
};

// =====================================
// EDIFICIOS DEL MAPA
// =====================================

export const BUILDINGS = [
  // Zona norte: comercial

  { x: 70, y: 70, w: 210, h: 165, style: 'office' },
  { x: 330, y: 85, w: 215, h: 145, style: 'shop' },

  { x: 700, y: 70, w: 205, h: 160, style: 'civic' },
  { x: 970, y: 85, w: 215, h: 145, style: 'apartment' },

  { x: 1350, y: 70, w: 190, h: 160, style: 'office' },
  { x: 1610, y: 85, w: 220, h: 145, style: 'industrial' },

  { x: 2630, y: 70, w: 215, h: 160, style: 'apartment' },
  { x: 2900, y: 85, w: 220, h: 145, style: 'shop' },

  // Zona central

  { x: 70, y: 570, w: 215, h: 160, style: 'shop' },
  { x: 340, y: 790, w: 205, h: 165, style: 'office' },

  { x: 700, y: 570, w: 210, h: 165, style: 'apartment' },
  { x: 970, y: 790, w: 215, h: 165, style: 'civic' },

  { x: 1350, y: 560, w: 185, h: 150, style: 'office' },
  { x: 1620, y: 560, w: 190, h: 150, style: 'shop' },

  { x: 1350, y: 850, w: 180, h: 130, style: 'shop' },
  { x: 1635, y: 850, w: 175, h: 130, style: 'apartment' },

  { x: 2630, y: 570, w: 220, h: 160, style: 'shop' },
  { x: 2900, y: 790, w: 220, h: 170, style: 'apartment' },

  // Zona sur

  { x: 70, y: 1170, w: 220, h: 160, style: 'industrial' },
  { x: 340, y: 1400, w: 205, h: 160, style: 'industrial' },

  { x: 700, y: 1170, w: 210, h: 155, style: 'office' },
  { x: 970, y: 1400, w: 215, h: 160, style: 'shop' },

  { x: 1350, y: 1170, w: 190, h: 150, style: 'apartment' },
  { x: 1620, y: 1400, w: 190, h: 155, style: 'house' },

  { x: 2630, y: 1170, w: 210, h: 160, style: 'house' },
  { x: 2900, y: 1400, w: 220, h: 160, style: 'house' },

  // Extremo sur: fábricas y viviendas

  { x: 80, y: 1780, w: 230, h: 170, style: 'industrial' },
  { x: 340, y: 1970, w: 215, h: 170, style: 'industrial' },

  { x: 700, y: 1780, w: 215, h: 160, style: 'house' },
  { x: 970, y: 1990, w: 215, h: 150, style: 'house' },

  { x: 1350, y: 1780, w: 200, h: 160, style: 'apartment' },
  { x: 1630, y: 1990, w: 195, h: 150, style: 'house' },

  { x: 2630, y: 1780, w: 220, h: 165, style: 'house' },
  { x: 2900, y: 1980, w: 220, h: 160, style: 'house' }
];

// =====================================
// ELEMENTOS DEL PARQUE
// =====================================

export const PARK_TREES = [
  { x: 2015, y: 90 },
  { x: 2090, y: 80 },
  { x: 2170, y: 100 },
  { x: 2420, y: 90 },

  { x: 2020, y: 200 },
  { x: 2110, y: 310 },
  { x: 2210, y: 365 },
  { x: 2420, y: 300 },

  { x: 2065, y: 365 },
  { x: 2380, y: 190 },
  { x: 2450, y: 370 }
];

export const PARK_POND = {
  x: 2225,
  y: 140,
  w: 130,
  h: 95
};

// =====================================
// COLISIONES ESTÁTICAS
// =====================================

export const OBSTACLES = [
  ...BUILDINGS,

  ...PARK_TREES.map(tree => ({
    x: tree.x - 9,
    y: tree.y - 9,
    w: 18,
    h: 18
  })),

  PARK_POND
];

// =====================================
// FUNCIONES GRÁFICAS
// =====================================

function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(
    Math.round(x),
    Math.round(y),
    Math.round(w),
    Math.round(h)
  );
}

function drawBuilding(ctx, building, index) {
  const style = STYLES[building.style] || STYLES.office;

  const { x, y, w, h } = building;

  // Sombra

  rect(ctx, x + 9, y + 10, w, h, '#233529');

  // Bordes

  rect(ctx, x, y, w, h, '#27382e');

  // Paredes

  rect(ctx, x + 4, y + 4, w - 8, h - 8, style.wall);

  // Tejado

  rect(
    ctx,
    x + 10,
    y + 10,
    w - 20,
    h - 20,
    style.roof
  );

  rect(
    ctx,
    x + 14,
    y + 14,
    w - 28,
    5,
    style.trim
  );

  // Líneas decorativas del techo

  rect(
    ctx,
    x + 18,
    y + 28,
    w - 36,
    3,
    '#263d32'
  );

  // Ventanas

  const columns = Math.max(2, Math.floor(w / 48));
  const rows = Math.max(2, Math.floor(h / 45));

  const availableWidth = w - 42;
  const availableHeight = h - 60;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      const wx =
        x + 21 + col * (availableWidth / columns);

      const wy =
        y + 38 + row * (availableHeight / rows);

      rect(ctx, wx, wy, 11, 9, '#253d38');

      rect(
        ctx,
        wx + 2,
        wy + 2,
        7,
        5,
        index % 2 === 0 ? '#a9bd99' : '#819d8e'
      );
    }
  }

  // Entrada

  rect(
    ctx,
    x + w / 2 - 11,
    y + h - 22,
    22,
    17,
    '#263a31'
  );

  rect(
    ctx,
    x + w / 2 - 8,
    y + h - 20,
    16,
    12,
    '#526d5b'
  );

  // Equipo de techo

  if (building.style === 'industrial') {
    rect(ctx, x + w - 45, y + 25, 24, 23, '#77847a');
    rect(ctx, x + w - 40, y + 30, 14, 13, '#394e43');
  }
}

function drawTree(ctx, tree, index) {
  const x = tree.x;
  const y = tree.y;

  rect(ctx, x - 3, y + 3, 8, 17, '#604932');

  rect(ctx, x - 11, y - 12, 23, 20, '#315b3a');

  rect(
    ctx,
    x - 8,
    y - 15,
    17,
    22,
    index % 2 ? '#527f4b' : '#608b52'
  );

  rect(ctx, x - 5, y - 11, 6, 6, '#9dbd70');
}

function drawPark(ctx) {
  // Zona verde

  rect(ctx, 1970, 38, 510, 386, '#607d50');
  rect(ctx, 1980, 48, 490, 366, '#81a55f');

  // Senderos

  rect(ctx, 1990, 195, 465, 17, '#b6af83');
  rect(ctx, 2160, 58, 18, 345, '#b6af83');
  rect(ctx, 1995, 335, 440, 15, '#b6af83');

  // Estanque

  rect(ctx, PARK_POND.x - 4, PARK_POND.y - 4, 138, 103, '#4c644b');
  rect(
    ctx,
    PARK_POND.x,
    PARK_POND.y,
    PARK_POND.w,
    PARK_POND.h,
    '#477e86'
  );

  rect(ctx, 2240, 158, 45, 5, '#84b6b1');
  rect(ctx, 2280, 200, 34, 5, '#84b6b1');

  // Árboles

  PARK_TREES.forEach((tree, index) => {
    drawTree(ctx, tree, index);
  });

  // Bancas

  rect(ctx, 2100, 245, 36, 7, '#76553e');
  rect(ctx, 2104, 252, 4, 6, '#44392e');
  rect(ctx, 2128, 252, 4, 6, '#44392e');

  rect(ctx, 2390, 260, 36, 7, '#76553e');
  rect(ctx, 2394, 267, 4, 6, '#44392e');
  rect(ctx, 2418, 267, 4, 6, '#44392e');
}

// =====================================
// ZONA INDUSTRIAL
// =====================================

function drawIndustrialYard(ctx) {
  rect(ctx, 38, 1745, 526, 450, '#58645b');
  rect(ctx, 48, 1755, 506, 430, '#70796b');

  // Patio de carga

  rect(ctx, 320, 1765, 225, 150, '#8a8a70');

  for (let i = 0; i < 7; i++) {
    rect(
      ctx,
      335 + i * 28,
      1777,
      3,
      122,
      '#b5a96a'
    );
  }

  // Contenedores

  rect(ctx, 350, 1920, 170, 54, '#9b644b');
  rect(ctx, 350, 1920, 170, 7, '#c0855b');

  rect(ctx, 375, 1990, 145, 65, '#597a8b');
  rect(ctx, 375, 1990, 145, 7, '#8dabb7');

  // Líneas de seguridad

  for (let i = 0; i < 9; i++) {
    rect(
      ctx,
      66 + i * 20,
      2160,
      11,
      5,
      i % 2 ? '#333a30' : '#c0ae67'
    );
  }
}

// =====================================
// CARRETERAS
// =====================================

const VERTICAL_ROADS = [620, 1260, 1900, 2540];
const HORIZONTAL_ROADS = [480, 1080, 1680];

function drawRoads(ctx) {
  // Carreteras verticales

  for (const x of VERTICAL_ROADS) {
    // Aceras

    rect(ctx, x - 56, 0, 112, MAP_HEIGHT, '#68796b');

    // Asfalto

    rect(ctx, x - 39, 0, 78, MAP_HEIGHT, '#303a3d');

    // Bordes

    rect(ctx, x - 40, 0, 2, MAP_HEIGHT, '#a4a38b');
    rect(ctx, x + 38, 0, 2, MAP_HEIGHT, '#a4a38b');

    // Línea central discontinua

    for (let y = 15; y < MAP_HEIGHT; y += 74) {
      rect(ctx, x - 2, y, 4, 35, '#c7b77a');
    }
  }

  // Carreteras horizontales

  for (const y of HORIZONTAL_ROADS) {
    rect(ctx, 0, y - 56, MAP_WIDTH, 112, '#68796b');

    rect(ctx, 0, y - 39, MAP_WIDTH, 78, '#303a3d');

    rect(ctx, 0, y - 40, MAP_WIDTH, 2, '#a4a38b');
    rect(ctx, 0, y + 38, MAP_WIDTH, 2, '#a4a38b');

    for (let x = 15; x < MAP_WIDTH; x += 74) {
      rect(ctx, x, y - 2, 35, 4, '#c7b77a');
    }
  }

  // Pasos peatonales

  for (const x of VERTICAL_ROADS) {
    for (const y of HORIZONTAL_ROADS) {
      for (let i = -3; i <= 3; i++) {
        // Cruces horizontales

        rect(
          ctx,
          x + i * 8 - 2,
          y - 47,
          4,
          17,
          '#d3d7c9'
        );

        rect(
          ctx,
          x + i * 8 - 2,
          y + 30,
          4,
          17,
          '#d3d7c9'
        );

        // Cruces verticales

        rect(
          ctx,
          x - 47,
          y + i * 8 - 2,
          17,
          4,
          '#d3d7c9'
        );

        rect(
          ctx,
          x + 30,
          y + i * 8 - 2,
          17,
          4,
          '#d3d7c9'
        );
      }
    }
  }
}

// =====================================
// TEXTURAS Y SEÑALIZACIÓN
// =====================================

function drawGround(ctx) {
  rect(ctx, 0, 0, MAP_WIDTH, MAP_HEIGHT, '#52694c');

  // Textura de la superficie

  ctx.fillStyle = 'rgba(190, 211, 132, 0.08)';

  for (let x = 20; x < MAP_WIDTH; x += 90) {
    for (let y = 20; y < MAP_HEIGHT; y += 90) {
      ctx.fillRect(x, y, 22, 3);
      ctx.fillRect(x + 8, y + 11, 3, 15);
    }
  }

  // Plazas y patios

  rect(ctx, 1320, 725, 520, 295, '#657d5a');
  rect(ctx, 1440, 740, 280, 25, '#a69c75');
  rect(ctx, 1440, 765, 25, 210, '#a69c75');

  // Bordes del mapa

  rect(ctx, 0, 0, MAP_WIDTH, 9, '#26392b');
  rect(ctx, 0, MAP_HEIGHT - 9, MAP_WIDTH, 9, '#26392b');
  rect(ctx, 0, 0, 9, MAP_HEIGHT, '#26392b');
  rect(ctx, MAP_WIDTH - 9, 0, 9, MAP_HEIGHT, '#26392b');
}

// =====================================
// ETIQUETAS DE DISTRITOS
// =====================================

function drawDistrictLabels(ctx) {
  ctx.save();

  ctx.font = 'bold 17px monospace';
  ctx.fillStyle = 'rgba(237, 243, 223, 0.76)';

  ctx.fillText('CENTRO COMERCIAL', 75, 270);
  ctx.fillText('DISTRITO CIVICO', 700, 270);
  ctx.fillText('PARQUE CENTRAL', 2030, 410);
  ctx.fillText('DISTRITO RESIDENCIAL', 2640, 1060);
  ctx.fillText('ZONA INDUSTRIAL', 65, 1728);
  ctx.fillText('BARRIO SUR', 700, 2190);

  ctx.restore();
}

// =====================================
// DIBUJAR TODA LA CIUDAD
// =====================================

export function drawCity(ctx) {
  ctx.save();

  drawGround(ctx);
  drawIndustrialYard(ctx);
  drawPark(ctx);

  drawRoads(ctx);

  BUILDINGS.forEach((building, index) => {
    drawBuilding(ctx, building, index);
  });

  drawDistrictLabels(ctx);

  ctx.restore();
}
