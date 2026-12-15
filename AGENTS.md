<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Use the shared DEFAULT_ITEMS from the catalog module for standard kit contents, including public agent tools, to keep all displays consistent.
- Use the shared InfiniteCarousel with Embla Auto Scroll for kit and testimonial sliders, so swipe, navigation, pause, and reduced-motion behavior stay consistent.
- Keep catalog cards and empty states in dedicated presentation components; preserve the catalog's existing filtering, selection, and availability logic.
- Testimonials show only real Google reviews supplied by the owner; never invent reviews.
- Admin access uses a server-verified password secret and an encrypted eight-hour HttpOnly session; check that session before image processing or privileged simulator operations so browser flags cannot authorize changes.
- Public recommendations are same-origin only and generated locally from the bundled catalog without paid AI calls, so visitors cannot consume AI credits.
- Simulator uploads accept only images verified by file signature, and the image route serves only image types with nosniff, so uploads cannot deliver active content.

- Keep official contact and business data in the shared business module to prevent divergent public information.
- Render the bundled real catalog during SSR and treat browser-stored edits as optional enhancements with a safe fallback, so delayed hydration or invalid storage never strands the catalog at zero.
