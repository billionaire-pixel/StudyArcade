export const fishList = [
  ['Tiny minnow', 'Common', '#68c7d5', '#1e748e', 'It darts between the lily pads.'],
  ['Silver carp', 'Common', '#b8ccdf', '#5d7da1', 'A silver flash under the pier.'],
  ['Jade perch', 'Uncommon', '#51cd99', '#166c59', 'Its stripes hide among the reeds.'],
  ['Moon trout', 'Rare', '#9d8cee', '#544599', 'Its scales shimmer like starlight.'],
  ['Sun koi', 'Legendary', '#ffb845', '#e15b35', 'A golden visitor with a flowing tail.'],
]
export const dishes: [string, string[], string][] = [
  ['Berry tart', ['apple', 'berry'], 'Bake'],
  ['Golden muffin', ['carrot', 'apple'], 'Bake'],
  ['Sunrise juice', ['carrot', 'berry'], 'Blend'],
  ['Orchard smoothie', ['apple', 'berry'], 'Blend'],
  ['Garden stew', ['carrot', 'plant'], 'Simmer'],
  ['Herb pie', ['plant', 'apple'], 'Bake'],
]

export const speciesDiscovered = (found: Record<string, number>) =>
  fishList.filter(([name]) => found[name] > 0).length
