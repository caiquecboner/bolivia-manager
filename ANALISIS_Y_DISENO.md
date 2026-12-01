# Bolivia Manager · Edición Santa Cruz
### Análisis de juegos de manager y diseño del juego

---

## 1. Qué tiene cada juego del género (y qué le sacamos)

| Juego | Lo mejor | Lo flojo | Qué tomamos |
|---|---|---|---|
| **True Football 1, 2, 3 y National Manager** (MKR Studio, Android) | Rápido y directo. Muchísimos clubes. Inferiores, estadio, sponsors y staff en menús simples. Se edita todo. | Gráficos viejos, poca optimización y un partido que se siente "de texto". | Ritmo ágil de "avanzar fecha", **editor completo** (nombres, colores, atributos) y gestión integral del club sin abrumar. |
| **Football Manager / FM Mobile** | Motor de partido 2D/3D creíble, profundidad táctica, staff, ojeo y desarrollo de juveniles realista. | Curva de aprendizaje alta y partidas lentas. | **Partido 2D en vivo** con jugadores que se mueven por formación, **desarrollo por edad y potencial** y cambios tácticos durante el partido. |
| **Top Eleven** | Se ve lindo, con mejoras visibles de estadio e instalaciones y la sensación de "mi club crece". | Pay-to-win y poca profundidad. | **Instalaciones por niveles** con efectos claros, obras que tardan semanas y progreso visible del estadio. |
| **Online Soccer Manager (OSM)** | Ligas reales, tácticas simples, mercado ágil y entrenamiento. | Repetitivo. | Ligas reales con **tabla, goleadores y mercado** simple de comprar y vender. |
| **Football Chairman** | Mirada de presidente: finanzas, deudas, construir estadio y directiva. | Casi no se ve el fútbol. | **Economía real del club**: taquilla, TV, sponsors, sueldos, mantenimiento y el **proyecto de estadio propio**. |
| **Hattrick** | Cantera y economía a largo plazo: criar juveniles y venderlos. | Muy lento (una fecha por semana real). | La idea de **club formador y vendedor**, que da origen a "Puente a Europa". |
| **Soccer Manager / Club Soccer Director** | Academias por categorías, red de ojeo e infraestructura. | Menús densos. | **Categorías Sub-23 a Sub-10** con entrenador propio y ascensos entre categorías. |

## 2. Lo que hace único a este juego

1. **Fútbol boliviano de verdad.** Los 16 clubes de la División Profesional 2026 con sus estadios y **la altura**: el que viene del llano a jugar a El Alto, La Paz, Potosí u Oruro se cansa más y rinde menos.
2. **Prioridad cruceña.** Blooming y Oriente Petrolero aparecen destacados, el **Clásico Cruceño** tiene ambiente especial (más público, más presión y moral en juego) y Blooming puede construir su **estadio propio**.
3. **Cantera completa:** Sub-23, 21, 19, 17, 15, 14, 13, 12, 11 y 10, más la **Escuelita (5 a 9 años)**:
   - Cada sede tiene un cupo de **500 niños**, y se pueden abrir más sedes (Plan 3000, Norte, Montero, etc.).
   - Las cuotas mensuales son **ingreso para el club**.
   - Los niños con mejor valoración, **desde los 7 años, pueden ascender a la Sub-10** para desarrollarse más rápido.
4. **Ciudad Deportiva:** gimnasio, piscina, sauna, centro médico, canchas de entrenamiento, residencia juvenil, centro de análisis, nutrición y psicología deportiva. Cada una tiene niveles y efectos reales.
5. **Departamentos del club:** ojeo (scouting), captación, marketing, médico, finanzas, prensa y comunicación, y dirección deportiva.
6. **Puente a Europa** (la "fábrica de talentos para exportación"): un programa para los mejores juveniles que aumenta su desarrollo y su **vitrina internacional**. Clubes europeos hacen ofertas y el club cobra la venta más un **% de reventa**. Otros nombres posibles: *Vitrina Europa*, *Semillero Export* o *Proyecto Exportación*.

## 3. Bucle de juego

`Preparar (táctica y alineación) → Jugar el partido en vivo (2D) → Resultados y tabla → Gestionar (cantera, obras, mercado, finanzas) → Siguiente fecha`

Al final de la temporada (30 fechas) se define el campeón y los descensos. Los jugadores cumplen años, los juveniles suben de categoría por edad, entra una nueva camada a la escuelita, hay premios económicos y se arma un nuevo fixture.

## 4. Lo técnico

- Juego web (HTML5 + Canvas) que funciona en **iPhone, Android y PC** desde el navegador, sin instalar nada.
- Se guarda solo en el dispositivo (autoguardado) y se puede exportar o importar la partida.
- Los jugadores son **ficticios** (no usamos datos de personas reales). Con el **Editor** podés ponerles los nombres que quieras. Los escudos son genéricos con los colores de cada club, no los oficiales.
