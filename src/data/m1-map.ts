import type { MapDef } from './types.ts'

export const M1_MAP: MapDef = {
  id: 'm1-global-12',
  regions: [
    { id: 'north_america', name: 'North America', neighbors: ['south_america'], seaNeighbors: ['western_europe', 'east_asia'], terrain: 'plains', baseGold: 4, baseManpower: 3 },
    { id: 'south_america', name: 'South America', neighbors: ['north_america'], seaNeighbors: ['western_europe', 'north_africa'], terrain: 'forest', baseGold: 3, baseManpower: 3 },
    { id: 'western_europe', name: 'Western Europe', neighbors: ['eastern_europe'], seaNeighbors: ['north_america', 'south_america', 'north_africa'], terrain: 'coast', baseGold: 6, baseManpower: 3 },
    { id: 'eastern_europe', name: 'Eastern Europe', neighbors: ['western_europe', 'russia', 'middle_east'], seaNeighbors: [], terrain: 'plains', baseGold: 4, baseManpower: 4 },
    { id: 'north_africa', name: 'North Africa', neighbors: ['sub_saharan_africa', 'middle_east'], seaNeighbors: ['western_europe', 'south_america'], terrain: 'desert', baseGold: 2, baseManpower: 2 },
    { id: 'sub_saharan_africa', name: 'Sub-Saharan Africa', neighbors: ['north_africa'], seaNeighbors: ['middle_east', 'india'], terrain: 'forest', baseGold: 3, baseManpower: 3 },
    { id: 'middle_east', name: 'Middle East', neighbors: ['eastern_europe', 'north_africa', 'india'], seaNeighbors: ['sub_saharan_africa'], terrain: 'desert', baseGold: 3, baseManpower: 2 },
    { id: 'india', name: 'India', neighbors: ['middle_east', 'southeast_asia', 'east_asia'], seaNeighbors: ['sub_saharan_africa', 'oceania'], terrain: 'plains', baseGold: 5, baseManpower: 5 },
    { id: 'southeast_asia', name: 'Southeast Asia', neighbors: ['india', 'east_asia'], seaNeighbors: ['oceania'], terrain: 'coast', baseGold: 4, baseManpower: 4 },
    { id: 'east_asia', name: 'East Asia', neighbors: ['india', 'southeast_asia', 'russia'], seaNeighbors: ['north_america', 'oceania'], terrain: 'plains', baseGold: 5, baseManpower: 5 },
    { id: 'russia', name: 'Russia', neighbors: ['eastern_europe', 'east_asia'], seaNeighbors: [], terrain: 'mountain', baseGold: 3, baseManpower: 4 },
    { id: 'oceania', name: 'Oceania', neighbors: [], seaNeighbors: ['india', 'southeast_asia', 'east_asia'], terrain: 'coast', baseGold: 3, baseManpower: 2 }
  ],
  factions: [
    { id: 'hanseatic', name: 'Hanseatic League', color: '#2b6cb0', isPlayer: true, startingRegions: ['western_europe'], startingGold: 10, startingManpower: 6 },
    { id: 'new_granada', name: 'Republic of New Granada', color: '#2f855a', isPlayer: false, startingRegions: ['south_america'], startingGold: 8, startingManpower: 6 },
    { id: 'zanzibar', name: 'Sultanate of Zanzibar', color: '#b7791f', isPlayer: false, startingRegions: ['sub_saharan_africa'], startingGold: 8, startingManpower: 5 },
    { id: 'siam', name: 'Kingdom of Siam', color: '#c05621', isPlayer: false, startingRegions: ['southeast_asia'], startingGold: 9, startingManpower: 5 },
    { id: 'bohemia', name: 'Kingdom of Bohemia', color: '#6b46c1', isPlayer: false, startingRegions: ['eastern_europe'], startingGold: 9, startingManpower: 6 }
  ],
  units: [
    { id: 'infantry', name: 'Infantry', attack: 3, defense: 3, goldCost: 3, manpowerCost: 4, upkeep: 1 },
    { id: 'cavalry', name: 'Cavalry', attack: 4, defense: 2, goldCost: 5, manpowerCost: 4, upkeep: 2 },
    { id: 'artillery', name: 'Artillery', attack: 5, defense: 1, goldCost: 8, manpowerCost: 3, upkeep: 2 }
  ]
}
