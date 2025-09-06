// Google Sheets API Integration para BotSpoty
// Este archivo maneja la conexión con Google Sheets para obtener las canciones

class GoogleSheetsAPI {
  constructor() {
    // API principal de SheetDB
    this.sheetDbApi = 'https://sheetdb.io/api/v1/7d24ssqnply8e';
    
    // URLs alternativas para diferentes métodos de acceso
    this.csvUrl = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRCkNnU-zLVldLYrxD-PT6pFAU4mEDPmaKwpnNIv5jJ3icVctmYLDRVHGPvS0l-aADRYWOYccxLPNXc/pub?output=csv';
    this.jsonUrl = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRCkNnU-zLVldLYrxD-PT6pFAU4mEDPmaKwpnNIv5jJ3icVctmYLDRVHGPvS0l-aADRYWOYccxLPNXc/pub?output=json';
    this.htmlUrl = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRCkNnU-zLVldLYrxD-PT6pFAU4mEDPmaKwpnNIv5jJ3icVctmYLDRVHGPvS0l-aADRYWOYccxLPNXc/pubhtml?gid=1982320659&single=true';
    
    // URLs de respaldo con el ID original
    this.spreadsheetId = '1h_NwlOKIedme_GatrdTVgyXBy2zo9HCTB2aVyisou48';
    this.gid = '1982320659';
    this.fallbackUrl = `https://docs.google.com/spreadsheets/d/${this.spreadsheetId}/gviz/tq?tqx=out:csv&gid=${this.gid}`;
  }

  // Método para verificar si el Google Sheet es público
  async checkSheetAccess() {
    try {
      const response = await fetch(this.publicUrl, { 
        method: 'HEAD',
        mode: 'no-cors'
      });
      return true;
    } catch (error) {
      console.log('Google Sheet no es público, usando método alternativo');
      return false;
    }
  }

  // Método para obtener canciones desde la API de SheetDB
  async getSongsFromSheetDB() {
    console.log('🎵 Intentando cargar canciones desde SheetDB API...');
    
    try {
      const response = await fetch(this.sheetDbApi, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      });
      
      console.log(`📊 Respuesta SheetDB: ${response.status} ${response.statusText}`);
      
      if (response.ok) {
        const data = await response.json();
        console.log('📄 Datos recibidos de SheetDB:', data);
        
        const songs = this.parseSheetDBData(data);
        
        if (songs.length > 0) {
          console.log(`✅ ¡Éxito! ${songs.length} canciones cargadas desde SheetDB`);
          console.log('🎵 Canciones encontradas:', songs.slice(0, 5));
          return songs;
        } else {
          console.log('⚠️ SheetDB no devolvió canciones válidas');
          return [];
        }
      } else {
        console.log(`❌ Error en SheetDB: ${response.status}`);
        return [];
      }
    } catch (error) {
      console.log('❌ Error en getSongsFromSheetDB:', error.message);
      return [];
    }
  }

  // Método para parsear datos de SheetDB
  parseSheetDBData(data) {
    console.log('📝 Parseando datos de SheetDB...');
    const songs = [];
    
    if (Array.isArray(data)) {
      for (let i = 0; i < data.length; i++) {
        const row = data[i];
        console.log(`📄 Fila ${i}:`, row);
        
        // Buscar cualquier campo que contenga datos de canciones
        for (const [key, value] of Object.entries(row)) {
          if (value && typeof value === 'string' && value.trim().length > 2) {
            let song = value.trim();
            
            // Filtrar encabezados y datos no válidos
            if (song !== 'Cancion' && 
                song !== 'Canción' && 
                song !== 'Song' &&
                song !== 'Spotify' &&
                !song.includes('Spotify : Cancion')) {
              
              // Agregar emoji si no lo tiene
              if (!song.includes('🎵')) {
                song = `🎵 ${song}`;
              }
              
              songs.push(song);
              console.log(`✅ Canción SheetDB agregada: "${song}"`);
            }
          }
        }
      }
    }
    
    console.log(`🎵 Total de canciones SheetDB parseadas: ${songs.length}`);
    return songs;
  }

  // Método para obtener canciones desde Google Sheets
  async getSongs() {
    console.log('🎵 Intentando cargar canciones desde Google Sheets...');
    
    // Primero intentar SheetDB API
    try {
      const sheetDbSongs = await this.getSongsFromSheetDB();
      if (sheetDbSongs.length > 0) {
        return sheetDbSongs;
      }
    } catch (error) {
      console.log('❌ Error con SheetDB, probando métodos alternativos');
    }
    
    // Si SheetDB falla, probar otros métodos
    const urls = [
      { url: this.csvUrl, method: 'CSV del Sheet Publicado', type: 'csv' },
      { url: this.jsonUrl, method: 'JSON del Sheet Publicado', type: 'json' },
      { url: this.htmlUrl, method: 'HTML del Sheet Publicado', type: 'html' },
      { url: this.fallbackUrl, method: 'CSV de Respaldo', type: 'csv' }
    ];

    for (const { url, method, type } of urls) {
      try {
        console.log(`🔄 Probando método: ${method}`);
        console.log(`📡 URL: ${url}`);
        
        const response = await fetch(url, {
          method: 'GET',
          mode: 'cors',
          headers: {
            'Accept': 'text/csv,application/json,text/html,*/*'
          }
        });
        
        console.log(`📊 Respuesta: ${response.status} ${response.statusText}`);
        
        if (response.ok) {
          const text = await response.text();
          console.log(`📄 Contenido recibido (primeros 500 chars):`, text.substring(0, 500));
          
          let songs = [];
          
          if (type === 'csv') {
            songs = this.parseCSV(text);
          } else if (type === 'json') {
            songs = this.parseJSON(text);
          } else if (type === 'html') {
            songs = this.parseHTML(text);
          }
          
          if (songs.length > 0) {
            console.log(`✅ ¡Éxito! ${songs.length} canciones cargadas con método: ${method}`);
            console.log('🎵 Canciones encontradas:', songs.slice(0, 5)); // Mostrar primeras 5
            return songs;
          } else {
            console.log(`⚠️ Método ${method} no devolvió canciones válidas`);
          }
        } else {
          console.log(`❌ Método ${method} falló: ${response.status}`);
        }
      } catch (error) {
        console.log(`❌ Error en método ${method}:`, error.message);
      }
    }

    // Si todos los métodos fallan, usar canciones de Spotify
    console.log('🔄 Todos los métodos fallaron, usando canciones de Spotify');
    return this.getSpotifyExampleSongs();
  }

  // Método para parsear CSV
  parseCSV(csvText) {
    console.log('📝 Parseando CSV...');
    const lines = csvText.split('\n');
    const songs = [];
    
    console.log(`📊 Total de líneas en CSV: ${lines.length}`);
    console.log('📄 Contenido completo del CSV:');
    console.log(csvText);
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      console.log(`📄 Línea ${i}: "${line}"`);
      
      if (line) {
        // Limpiar comillas y espacios
        let cleanLine = line.replace(/^"|"$/g, '').trim();
        
        // Si la línea contiene datos válidos (no es encabezado vacío)
        if (cleanLine && 
            cleanLine !== 'Cancion' && 
            cleanLine !== 'Canción' && 
            cleanLine !== 'Song' &&
            cleanLine !== 'Spotify' &&
            !cleanLine.includes('Spotify : Cancion') &&
            cleanLine.length > 2) {
          
          // Agregar emoji si no lo tiene
          if (!cleanLine.includes('🎵')) {
            cleanLine = `🎵 ${cleanLine}`;
          }
          
          songs.push(cleanLine);
          console.log(`✅ Canción agregada: "${cleanLine}"`);
        }
      }
    }
    
    console.log(`🎵 Total de canciones parseadas: ${songs.length}`);
    return songs;
  }

  // Método para parsear JSON
  parseJSON(jsonText) {
    console.log('📝 Parseando JSON...');
    try {
      const data = JSON.parse(jsonText);
      const songs = [];
      
      if (data.table && data.table.rows) {
        for (let i = 1; i < data.table.rows.length; i++) { // Saltar encabezado
          const row = data.table.rows[i];
          if (row.c && row.c[0] && row.c[0].v) {
            let song = row.c[0].v.toString().trim();
            if (song && song.length > 2) {
              if (!song.includes('🎵')) {
                song = `🎵 ${song}`;
              }
              songs.push(song);
              console.log(`✅ Canción JSON agregada: "${song}"`);
            }
          }
        }
      }
      
      console.log(`🎵 Total de canciones JSON parseadas: ${songs.length}`);
      return songs;
    } catch (error) {
      console.log('❌ Error parseando JSON:', error);
      return [];
    }
  }

  // Método para parsear HTML
  parseHTML(htmlText) {
    console.log('📝 Parseando HTML...');
    try {
      // Crear un parser temporal para extraer datos de la tabla
      const parser = new DOMParser();
      const doc = parser.parseFromString(htmlText, 'text/html');
      const songs = [];
      
      // Buscar la tabla principal
      const table = doc.querySelector('table');
      if (!table) {
        console.log('❌ No se encontró tabla en el HTML');
        return [];
      }
      
      // Buscar todas las filas de la tabla
      const rows = table.querySelectorAll('tr');
      console.log(`📊 Total de filas encontradas: ${rows.length}`);
      
      let foundHeader = false;
      
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        const cells = row.querySelectorAll('td, th');
        
        // Verificar si esta fila contiene el encabezado
        const rowText = row.textContent.trim();
        console.log(`📄 Fila ${i}: "${rowText}"`);
        
        if (rowText.includes('Spotify') && rowText.includes('Cancion')) {
          foundHeader = true;
          console.log(`✅ Encabezado encontrado en fila ${i}`);
          continue; // Saltar el encabezado
        }
        
        // Si ya encontramos el encabezado, procesar las filas siguientes
        if (foundHeader) {
          for (let j = 0; j < cells.length; j++) {
            const cellText = cells[j].textContent.trim();
            console.log(`📝 Celda ${j}: "${cellText}"`);
            
            if (cellText && 
                cellText !== 'Cancion' && 
                cellText !== 'Canción' && 
                cellText !== 'Song' &&
                cellText !== 'Spotify' &&
                cellText.length > 2) {
              
              let song = cellText;
              if (!song.includes('🎵')) {
                song = `🎵 ${song}`;
              }
              songs.push(song);
              console.log(`✅ Canción HTML agregada: "${song}"`);
            }
          }
        }
      }
      
      if (!foundHeader) {
        console.log('⚠️ No se encontró el encabezado "Spotify : Cancion"');
        // Si no se encuentra el encabezado, intentar extraer todas las celdas con datos
        const allCells = doc.querySelectorAll('td');
        for (let i = 0; i < allCells.length; i++) {
          const cellText = allCells[i].textContent.trim();
          if (cellText && 
              cellText !== 'Cancion' && 
              cellText !== 'Canción' && 
              cellText !== 'Song' &&
              cellText !== 'Spotify' &&
              cellText.length > 2) {
            
            let song = cellText;
            if (!song.includes('🎵')) {
              song = `🎵 ${song}`;
            }
            songs.push(song);
            console.log(`✅ Canción HTML agregada (sin encabezado): "${song}"`);
          }
        }
      }
      
      console.log(`🎵 Total de canciones HTML parseadas: ${songs.length}`);
      return songs;
    } catch (error) {
      console.log('❌ Error parseando HTML:', error);
      return [];
    }
  }

  // Método para obtener canciones desde el enlace específico
  async getSongsFromSpecificLink() {
    console.log('🎵 Extrayendo datos del enlace específico...');
    
    try {
      const response = await fetch('https://docs.google.com/spreadsheets/d/e/2PACX-1vRCkNnU-zLVldLYrxD-PT6pFAU4mEDPmaKwpnNIv5jJ3icVctmYLDRVHGPvS0l-aADRYWOYccxLPNXc/pubhtml?gid=1982320659&single=true');
      
      if (response.ok) {
        const htmlText = await response.text();
        console.log('📄 HTML recibido del enlace específico');
        console.log('📄 Primeros 1000 caracteres del HTML:', htmlText.substring(0, 1000));
        
        // Intentar parsear HTML con el método mejorado
        const songs = this.parseHTML(htmlText);
        
        if (songs.length > 0) {
          console.log(`✅ ${songs.length} canciones extraídas del enlace específico`);
          return songs;
        } else {
          console.log('⚠️ No se encontraron canciones en el enlace específico, intentando método alternativo...');
          
          // Intentar método alternativo de extracción
          const alternativeSongs = this.parseHTMLAlternative(htmlText);
          if (alternativeSongs.length > 0) {
            console.log(`✅ ${alternativeSongs.length} canciones extraídas con método alternativo`);
            return alternativeSongs;
          }
          
          // Si no hay canciones, usar canciones de Spotify
          console.log('🔄 Usando canciones de Spotify como fallback');
          return this.getSpotifyExampleSongs();
        }
      } else {
        console.log(`❌ Error accediendo al enlace específico: ${response.status}`);
        return this.getSpotifyExampleSongs();
      }
    } catch (error) {
      console.log('❌ Error en getSongsFromSpecificLink:', error);
      return this.getSpotifyExampleSongs();
    }
  }

  // Método alternativo para parsear HTML
  parseHTMLAlternative(htmlText) {
    console.log('📝 Parseando HTML con método alternativo...');
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(htmlText, 'text/html');
      const songs = [];
      
      // Buscar todas las celdas que contengan texto
      const allCells = doc.querySelectorAll('td, th');
      console.log(`📊 Total de celdas encontradas: ${allCells.length}`);
      
      for (let i = 0; i < allCells.length; i++) {
        const cellText = allCells[i].textContent.trim();
        console.log(`📝 Celda ${i}: "${cellText}"`);
        
        // Filtrar celdas que contengan datos de canciones
        if (cellText && 
            cellText !== 'Cancion' && 
            cellText !== 'Canción' && 
            cellText !== 'Song' &&
            cellText !== 'Spotify' &&
            !cellText.includes('Spotify : Cancion') &&
            cellText.length > 2 &&
            (cellText.includes('-') || cellText.includes('–') || cellText.includes('by') || cellText.includes('ft') || cellText.includes('feat'))) {
          
          let song = cellText;
          if (!song.includes('🎵')) {
            song = `🎵 ${song}`;
          }
          songs.push(song);
          console.log(`✅ Canción alternativa agregada: "${song}"`);
        }
      }
      
      console.log(`🎵 Total de canciones alternativas parseadas: ${songs.length}`);
      return songs;
    } catch (error) {
      console.log('❌ Error en parseHTMLAlternative:', error);
      return [];
    }
  }

  // Canciones de ejemplo específicas de Spotify
  getSpotifyExampleSongs() {
    return [
      "🎵 Blinding Lights - The Weeknd",
      "🎵 Watermelon Sugar - Harry Styles",
      "🎵 Levitating - Dua Lipa",
      "🎵 Good 4 U - Olivia Rodrigo",
      "🎵 Stay - The Kid LAROI & Justin Bieber",
      "🎵 Industry Baby - Lil Nas X ft. Jack Harlow",
      "🎵 Heat Waves - Glass Animals",
      "🎵 Bad Habits - Ed Sheeran",
      "🎵 Peaches - Justin Bieber ft. Daniel Caesar",
      "🎵 Kiss Me More - Doja Cat ft. SZA",
      "🎵 Montero - Lil Nas X",
      "🎵 Drivers License - Olivia Rodrigo",
      "🎵 Positions - Ariana Grande",
      "🎵 Dynamite - BTS",
      "🎵 Savage - Megan Thee Stallion",
      "🎵 WAP - Cardi B ft. Megan Thee Stallion",
      "🎵 Rockstar - DaBaby ft. Roddy Ricch",
      "🎵 Circles - Post Malone",
      "🎵 Don't Start Now - Dua Lipa",
      "🎵 The Box - Roddy Ricch"
    ];
  }

  // Canciones de respaldo en caso de error
  getFallbackSongs() {
    return [
      "🎵 Bohemian Rhapsody - Queen",
      "🎵 Hotel California - Eagles", 
      "🎵 Imagine - John Lennon",
      "🎵 Billie Jean - Michael Jackson",
      "🎵 Sweet Child O' Mine - Guns N' Roses",
      "🎵 Like a Rolling Stone - Bob Dylan",
      "🎵 Smells Like Teen Spirit - Nirvana",
      "🎵 Hey Jude - The Beatles",
      "🎵 Stairway to Heaven - Led Zeppelin",
      "🎵 What's Going On - Marvin Gaye",
      "🎵 Purple Rain - Prince",
      "🎵 Born to Run - Bruce Springsteen",
      "🎵 Respect - Aretha Franklin",
      "🎵 Good Vibrations - The Beach Boys",
      "🎵 My Generation - The Who",
      "🎵 Don't Stop Believin' - Journey",
      "🎵 Sweet Caroline - Neil Diamond",
      "🎵 Livin' on a Prayer - Bon Jovi",
      "🎵 Eye of the Tiger - Survivor",
      "🎵 We Will Rock You - Queen"
    ];
  }

  // Método para formatear canciones para el marquee
  formatSongsForMarquee(songs) {
    return songs.map(song => {
      // Si la canción no tiene emoji, agregar uno
      if (!song.includes('🎵')) {
        return `🎵 ${song}`;
      }
      return song;
    });
  }
}

// Función principal para cargar y mostrar canciones
async function loadSongsFromGoogleSheets() {
  const sheetsAPI = new GoogleSheetsAPI();
  
  try {
    // Obtener canciones desde Google Sheets
    const songs = await sheetsAPI.getSongs();
    
    // Formatear canciones
    const formattedSongs = sheetsAPI.formatSongsForMarquee(songs);
    
    // Actualizar el marquee
    updateMarquee(formattedSongs);
    
    console.log('Canciones cargadas exitosamente:', formattedSongs.length);
    
  } catch (error) {
    console.error('Error cargando canciones:', error);
    
    // Usar canciones de respaldo
    const fallbackSongs = sheetsAPI.getFallbackSongs();
    updateMarquee(fallbackSongs);
  }
}

// Función para actualizar el marquee con las canciones
function updateMarquee(songs) {
  const marqueeContent = document.getElementById('songsMarquee');
  
  if (!marqueeContent) {
    console.error('Elemento marquee no encontrado');
    return;
  }
  
  // Limpiar contenido actual
  marqueeContent.innerHTML = '';
  
  // Si no hay canciones, mostrar mensaje
  if (!songs || songs.length === 0) {
    const noSongsItem = document.createElement('div');
    noSongsItem.className = 'song-item';
    noSongsItem.innerHTML = '<span class="song-title">🎵 No hay canciones disponibles</span>';
    marqueeContent.appendChild(noSongsItem);
    return;
  }
  
  // Duplicar las canciones para un marquee continuo sin espacios
  const songsToShow = [...songs, ...songs, ...songs, ...songs];
  
  songsToShow.forEach(song => {
    const songItem = document.createElement('div');
    songItem.className = 'song-item';
    songItem.innerHTML = `<span class="song-title">${song}</span>`;
    marqueeContent.appendChild(songItem);
  });
  
  // Ajustar velocidad de animación basada en la cantidad de canciones
  const totalSongs = songsToShow.length;
  const animationDuration = Math.max(20, totalSongs * 2); // Mínimo 20 segundos
  
  marqueeContent.style.animationDuration = `${animationDuration}s`;
}

// Función para recargar canciones manualmente
function refreshSongs() {
  const marqueeContent = document.getElementById('songsMarquee');
  if (marqueeContent) {
    marqueeContent.innerHTML = '<div class="song-item"><span class="song-title">🎵 Actualizando canciones...</span></div>';
  }
  
  setTimeout(() => {
    loadSongsFromGoogleSheets();
  }, 1000);
}

// Función para recargar canciones manualmente
function reloadSongs() {
  const marqueeContent = document.getElementById('songsMarquee');
  if (marqueeContent) {
    marqueeContent.innerHTML = '<div class="song-item"><span class="song-title">🎵 Recargando canciones...</span></div>';
  }
  
  setTimeout(() => {
    loadSongsFromGoogleSheets();
  }, 1000);
}

// Auto-refresh cada 5 minutos - DESACTIVADO
// setInterval(refreshSongs, 5 * 60 * 1000);

// Función de debug para probar URLs manualmente
async function debugGoogleSheets() {
  console.log('🔍 Iniciando debug de Google Sheets...');
  const sheetsAPI = new GoogleSheetsAPI();
  
  console.log('📋 URLs configuradas:');
  console.log('1. SheetDB API:', sheetsAPI.sheetDbApi);
  console.log('2. CSV del Sheet Publicado:', sheetsAPI.csvUrl);
  console.log('3. JSON del Sheet Publicado:', sheetsAPI.jsonUrl);
  console.log('4. HTML del Sheet Publicado:', sheetsAPI.htmlUrl);
  console.log('5. CSV de Respaldo:', sheetsAPI.fallbackUrl);
  
  // Probar SheetDB API primero
  console.log('\n🧪 Probando SheetDB API:');
  try {
    const songsFromSheetDB = await sheetsAPI.getSongsFromSheetDB();
    console.log(`🎵 Canciones de SheetDB: ${songsFromSheetDB.length}`);
    if (songsFromSheetDB.length > 0) {
      console.log('Primeras 5 canciones:', songsFromSheetDB.slice(0, 5));
    }
  } catch (error) {
    console.log(`Error en SheetDB: ${error.message}`);
  }
  
  // Probar cada URL individualmente
  const urls = [
    { url: sheetsAPI.csvUrl, name: 'CSV del Sheet Publicado' },
    { url: sheetsAPI.jsonUrl, name: 'JSON del Sheet Publicado' },
    { url: sheetsAPI.htmlUrl, name: 'HTML del Sheet Publicado' },
    { url: sheetsAPI.fallbackUrl, name: 'CSV de Respaldo' }
  ];
  
  for (const { url, name } of urls) {
    console.log(`\n🧪 Probando ${name}:`);
    console.log(`URL: ${url}`);
    
    try {
      const response = await fetch(url);
      console.log(`Status: ${response.status} ${response.statusText}`);
      
      if (response.ok) {
        const text = await response.text();
        console.log(`Contenido (primeros 500 chars):`);
        console.log(text.substring(0, 500));
        console.log(`Tamaño total: ${text.length} caracteres`);
        
        // Probar parsing
        let songs = [];
        if (url.includes('csv') || url.includes('gviz')) {
          songs = sheetsAPI.parseCSV(text);
        } else if (url.includes('json')) {
          songs = sheetsAPI.parseJSON(text);
        } else if (url.includes('html')) {
          songs = sheetsAPI.parseHTML(text);
        }
        console.log(`🎵 Canciones extraídas: ${songs.length}`);
        if (songs.length > 0) {
          console.log('Primeras 3 canciones:', songs.slice(0, 3));
        }
      }
    } catch (error) {
      console.log(`Error: ${error.message}`);
    }
  }
  
  // Probar carga completa
  console.log('\n🎵 Probando carga completa...');
  const songs = await sheetsAPI.getSongs();
  console.log(`Resultado final: ${songs.length} canciones`);
  console.log('Primeras 5 canciones:', songs.slice(0, 5));
}

// Función para mostrar todo el contenido del HTML
async function showFullHTML() {
  console.log('🔍 Mostrando contenido completo del HTML...');
  
  try {
    const response = await fetch('https://docs.google.com/spreadsheets/d/e/2PACX-1vRCkNnU-zLVldLYrxD-PT6pFAU4mEDPmaKwpnNIv5jJ3icVctmYLDRVHGPvS0l-aADRYWOYccxLPNXc/pub?output=csv');
    
    if (response.ok) {
      const htmlText = await response.text();
      console.log('📄 CONTENIDO COMPLETO DEL HTML:');
      console.log(htmlText);
      
      // También mostrar el HTML parseado
      const parser = new DOMParser();
      const doc = parser.parseFromString(htmlText, 'text/html');
      
      console.log('\n📊 ESTRUCTURA DE LA TABLA:');
      const tables = doc.querySelectorAll('table');
      console.log(`Total de tablas: ${tables.length}`);
      
      tables.forEach((table, tableIndex) => {
        console.log(`\n📋 Tabla ${tableIndex + 1}:`);
        const rows = table.querySelectorAll('tr');
        console.log(`Total de filas: ${rows.length}`);
        
        rows.forEach((row, rowIndex) => {
          const cells = row.querySelectorAll('td, th');
          console.log(`Fila ${rowIndex}: ${cells.length} celdas`);
          
          cells.forEach((cell, cellIndex) => {
            const cellText = cell.textContent.trim();
            console.log(`  Celda ${cellIndex}: "${cellText}"`);
          });
        });
      });
      
    } else {
      console.log(`❌ Error: ${response.status} ${response.statusText}`);
    }
  } catch (error) {
    console.log(`❌ Error: ${error.message}`);
  }
}

// Función específica para probar SheetDB API
async function testSheetDB() {
  console.log('🔍 Probando SheetDB API específicamente...');
  const sheetsAPI = new GoogleSheetsAPI();
  
  try {
    const response = await fetch(sheetsAPI.sheetDbApi);
    console.log(`Status: ${response.status} ${response.statusText}`);
    
    if (response.ok) {
      const data = await response.json();
      console.log('📄 Datos completos de SheetDB:');
      console.log(data);
      
      const songs = sheetsAPI.parseSheetDBData(data);
      console.log(`🎵 Total de canciones extraídas: ${songs.length}`);
      console.log('🎵 Todas las canciones:', songs);
      
      return songs;
    } else {
      console.log(`❌ Error: ${response.status}`);
    }
  } catch (error) {
    console.log(`❌ Error: ${error.message}`);
  }
}

// Exportar funciones para uso global
window.loadSongsFromGoogleSheets = loadSongsFromGoogleSheets;
window.refreshSongs = refreshSongs;
window.reloadSongs = reloadSongs;
window.debugGoogleSheets = debugGoogleSheets;
window.showFullHTML = showFullHTML;
window.testSheetDB = testSheetDB;