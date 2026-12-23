ServerEvents.tags('item', event => {
    // Preserved author trim fix for kept mods
    event.remove('minecraft:trim_materials', 'rubinated_nether:ruby')
})
