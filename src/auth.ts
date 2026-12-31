// Django rotates this cookie after login. Read the current value for each write.
export async function request(path: string, body?: object) {
  const csrf = document.cookie
    .split("; ")
    .find((item) => item.startsWith("csrftoken="))
    ?.split("=")[1];
  const response = await fetch(path, {
    cache: "no-store",
    ...(body
      ? {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-CSRFToken": csrf ?? "",
          },
          body: JSON.stringify(body),
        }
      : {}),
  });
  if (response.status === 401 && path === "/api/pulse") {
    window.location.replace("/?signin");
    throw Error("Your session has ended.");
  }
  if (!response.headers.get("content-type")?.includes("application/json"))
    throw Error("Refresh the page and try again.");
  const data = await response.json();
  if (!response.ok) throw Error(data.message || "Please try again.");
  return data;
}
