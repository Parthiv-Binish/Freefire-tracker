# Free Fire visual assets for DropZone

## Recommended sources

### Free Fire Community API asset endpoint

- Docs: https://docs.freefirecommunity.com/
- Endpoint: `GET https://developers.freefirecommunity.com/api/v1/image?itemID=ITEM_ID`
- Returns PNG/JPEG for item IDs in its asset database.
- Requires the `x-api-key` header.
- The current pricing page lists Game Assets/Images under the Developer plan (12,000 requests/month). Beginner does not list this endpoint.
- DropZone proxies this endpoint through `/api/assets/:itemId`, keeping the API key on the server and caching image responses.

### GitHub item icon CDN

- Repository: https://github.com/ShahGCreator/icon
- CDN pattern: `https://cdn.jsdelivr.net/gh/ShahGCreator/icon@main/PNG/ITEM_ID.png`
- The repository advertises an MIT licence for its project. That licence should not be interpreted as a blanket licence to Free Fire's underlying game art, trademarks or character designs.
- Check the current repository LICENSE, attribution requirements, source asset provenance and any rights-holder restrictions before using these files in a public or monetized service.

### Free Fire item catalogue

- Repository: https://github.com/AfnanTawsif/ff-catalog
- Item icon pattern: `https://cdn.jsdelivr.net/gh/AfnanTawsif/ff-catalog@main/Item-icons/ITEM_ID.webp`
- Its README points to an item database and source list. Verify current maintenance, file availability and asset rights before shipping.

## Asset use in DropZone

- Prefer official/community API-provided image IDs returned by the player's real profile.
- Do not guess avatar, weapon or costume IDs.
- Never bundle a large scraped game asset pack without checking rights and provenance.
- Use a neutral fallback when an asset is missing.
- Cache remote assets to reduce provider quota consumption.
- Use alt text and fixed image dimensions to avoid layout shift.
- Do not hotlink copyrighted promotional key art unless its use is permitted.
- DropZone is an independent fan project and is not affiliated with Garena.

## Important licensing distinction

An open-source repository's MIT licence generally covers the repository's code. It does not automatically grant permission to redistribute artwork, icons, logos, character images or other copyrighted Free Fire game assets. Obtain permission or use only assets whose specific licence permits the intended use.
