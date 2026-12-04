
import "@supabase/functions-js/edge-runtime.d.ts";
import {
  createRemoteJWKSet,
  jwtVerify,
} from "npm:jose@^6.1.0";

const TMDB_API_URL = "https://api.themoviedb.org/3";
const TMDB_IMAGE_URL = "https://image.tmdb.org/t/p";

const FIREBASE_PROJECT_ID = "movieblog-36ca1";

const firebaseJWKS = createRemoteJWKSet(
  new URL(
    "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"
  )
);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function jsonResponse(
  body: Record<string, unknown>,
  status = 200
) {
  return Response.json(body, {
    status,
    headers: corsHeaders,
  });
}

async function verifyFirebaseToken(req: Request) {
  const authorization = req.headers.get("Authorization");

  if (!authorization?.startsWith("Bearer ")) {
    throw new Error("Missing Firebase token");
  }

  const token = authorization.slice(7).trim();

  if (!token) {
    throw new Error("Empty Firebase token");
  }

  const { payload } = await jwtVerify(token, firebaseJWKS, {
    algorithms: ["RS256"],
    issuer: `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`,
    audience: FIREBASE_PROJECT_ID,
  });

  if (
    typeof payload.sub !== "string" ||
    payload.sub.length === 0
  ) {
    throw new Error("Invalid Firebase user claims");
  }

  return payload;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      status: 200,
      headers: corsHeaders,
    });
  }

  if (req.method !== "POST") {
    return jsonResponse(
      { error: "Méthode non autorisée." },
      405
    );
  }

  try {
    // Vérification cryptographique du jeton Firebase.
    await verifyFirebaseToken(req);
  } catch (error) {
    console.error("Firebase authentication failed:", error);

    return jsonResponse(
      { error: "Authentification invalide. Reconnecte-toi." },
      401
    );
  }

  try {
    const body = await req.json();

    const query =
      typeof body.query === "string" ? body.query.trim() : "";

    if (query.length < 2) {
      return jsonResponse(
        { error: "Saisis au moins deux caractères." },
        400
      );
    }

    if (query.length > 100) {
      return jsonResponse(
        { error: "La recherche est trop longue." },
        400
      );
    }

    const token = Deno.env.get("TMDB_API_READ_ACCESS_TOKEN");

    if (!token) {
      console.error("TMDB token is not configured.");

      return jsonResponse(
        { error: "Le service de recherche est indisponible." },
        500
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
      console.error("TMDB API error:", tmdbResponse.status);

      return jsonResponse(
        { error: "Impossible de rechercher les films." },
        502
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

    return jsonResponse({
      results: movies,
      totalResults: data.total_results ?? 0,
    });
  } catch (error) {
    console.error("Movie search error:", error);

    return jsonResponse(
      { error: "Une erreur est survenue pendant la recherche." },
      500
    );
  }
});
