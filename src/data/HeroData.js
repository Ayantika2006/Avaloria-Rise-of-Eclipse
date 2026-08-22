// ============================================================
// HeroData
//
// Selectable heroes. Each hero maps to a look (layer tints
// applied by CharacterFactory) and a UI accent color. Only one
// hero is used per play session — the choice is passed from the
// Character Select screen through the Scene Registry.
// ============================================================

export const HEROES = [

    {
        id: "aether",
        name: "Aether",
        color: 0x00F5FF,
        power: "Energy Manipulation",
        description: "Channels the light of the eclipsed sky into raw force.",
        tints: {
            clothes: 0x12CBE8,
            hair: 0xEAF6FF
        }
    },

    {
        id: "titan",
        name: "Titan",
        color: 0xFF355E,
        power: "Super Strength",
        description: "Brute force that shatters whatever stands in his way.",
        tints: {
            clothes: 0xC82242,
            hair: 0x3A2020
        }
    },

    {
        id: "shadow",
        name: "Shadow",
        color: 0x8B5CF6,
        power: "Stealth Combat",
        description: "Moves like the void between the stars.",
        tints: {
            clothes: 0x4B2A8C,
            hair: 0x16161E
        }
    }

];

export function getHero(id) {
    return HEROES.find(h => h.id === id) || HEROES[0];
}
