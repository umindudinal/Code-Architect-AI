import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { Octokit } from "octokit";

export async function GET() {
  try {
    const session = await auth();
    const accessToken = (session as { accessToken?: string } | null)?.accessToken;

    if (!accessToken) {
      return NextResponse.json({ repos: [] }, { status: 401 });
    }

    const octokit = new Octokit({ auth: accessToken });

    // User ගේ public සහ private repos 50ක් recently updated පිළිවෙළට ගැනීම
    const { data } = await octokit.rest.repos.listForAuthenticatedUser({
      sort: "updated",
      per_page: 50,
      affiliation: "owner,collaborator",
    });

    const repos = data.map((repo) => ({
      id: repo.id,
      fullName: repo.full_name,
      htmlUrl: repo.html_url,
      isPrivate: repo.private,
      language: repo.language,
    }));

    return NextResponse.json({ repos }, { status: 200 });
  } catch (error) {
    console.error("Failed to fetch user repos:", error);
    return NextResponse.json(
      { error: "Repositories fetch කිරීමේදී දෝෂයක් ඇති විය." },
      { status: 500 }
    );
  }
}