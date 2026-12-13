# Free Fire visual assets for DropZone

## Selected source: ShahGCreator Free Fire item icon repository

- Repository: https://github.com/ShahGCreator/icon
- Documented CDN pattern: `https://cdn.jsdelivr.net/gh/ShahGCreator/icon@main/PNG/{item_ID}.png`.
- Example image: https://cdn.jsdelivr.net/gh/ShahGCreator/icon@main/PNG/907092607.png
- Serves individual PNG item icons by numeric Free Fire item ID.
- No API key or separate account is required.
- DropZone's `/api/assets/:itemId` route validates numeric IDs, fetches images server-side, enforces a content-type and response-size limit, and caches successful images.

## Important limitation

This is an item-icon library, not a rank-badge catalogue and not a player-statistics API. It does not document named rank image files such as `diamond.png` or `heroic.png`. Do not use arbitrary item IDs as rank badges. The Rank Explorer keeps its designed SVG fallback until verified rank-specific assets are identified.

## Alternative catalogue

- Repository: https://github.com/AfnanTawsif/ff-catalog
- CDN pattern: `https://cdn.jsdelivr.net/gh/AfnanTawsif/ff-catalog@main/Item-icons/{itemID}.webp`.
- This is another item icon source, not a player or rank API.

## Licensing and attribution

The ShahGCreator repository advertises an MIT licence for its project. An open-source repository's code licence does not automatically grant permission to redistribute Free Fire's underlying artwork, icons, logos, character images or trademarks. Check the repository's current licence, asset provenance and rights-holder restrictions before public or monetized use. DropZone is an independent fan project and is not affiliated with Garena.