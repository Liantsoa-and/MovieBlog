
import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";

const TMDB_API_URL = "https://api.themoviedb.org/3";
const TMDB_IMAGE_URL = "https://image.tmdb.org/t/p";

export default {
  fetch: withSupabase(
    { auth: "user" },
    async (req, ctx) => {
      if (req.method !== "POST") {
        return Response.json(
          { error: "Méthode non autorisée." },
          { status: 405 }
        );
      }

      try {
        const body = await req.json();
        const query =
          typeof body.query === "string" ? body.query.trim() : "";

        if (query.length < 2) {
          return Response.json(
            { error: "Saisis au moins deux caractères." },
            { status: 400 }
          );
        }

        if (query.length > 100) {
          return Response.json(
            { error: "La recherche est trop longue." },
            { status: 400 }
          );
        }

        const token = Deno.env.get(
          "TMDB_API_READ_ACCESS_TOKEN"
        );

        if (!token) {
          console.error("TMDB token is not configured.");

          return Response.json(
            { error: "Le service de recherche est indisponible." },
            { status: 500 }
          );
        }

        const params = new URLSearchParams({
          query,
          language: "fr-FR",
          include_adult: "false",
          page: "1",
        });

        const tmdbResponse = await fetch(
          `${TMDB_API_URL}/search/movie?${params.toString()}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: "application/json",
            },
          }
        );

        if (!tmdbResponse.ok) {
          console.error(
            "TMDB API error:",
            tmdbResponse.status
          );

          return Response.json(
            { error: "Impossible de rechercher les films." },
            { status: 502 }
          );
        }

        const data = await tmdbResponse.json();

        const movies = (data.results ?? [])
          .slice(0, 10)
          .map((movie: Record<string, unknown>) => ({
            id: movie.id,
            title: movie.title,
            originalTitle: movie.original_title,
            overview: movie.overview,
            releaseDate: movie.release_date,
            posterPath: movie.poster_path,
            backdropPath: movie.backdrop_path,
            posterUrl: movie.poster_path
              ? `${TMDB_IMAGE_URL}/w500${movie.poster_path}`
              : null,
            backdropUrl: movie.backdrop_path
              ? `${TMDB_IMAGE_URL}/w1280${movie.backdrop_path}`
              : null,
            genreIds: movie.genre_ids,
            originalLanguage: movie.original_language,
            voteAverage: movie.vote_average,
          }));

        return Response.json({
          results: movies,
          totalResults: data.total_results ?? 0,
        });
      } catch (error) {
        console.error("Movie search error:", error);

        return Response.json(
          { error: "Une erreur est survenue pendant la recherche." },
          { status: 500 }
        );
      }
    }
  ),
};
