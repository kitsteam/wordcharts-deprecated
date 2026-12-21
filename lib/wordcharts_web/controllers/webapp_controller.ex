defmodule WordchartsWeb.WebappController do
  use WordchartsWeb, :controller

  # Optional date (YYYY-MM-DD) on which this installation is shut down. If set,
  # it is passed to the react app via a meta tag and shown in the maintenance notice.
  @shutdown_date_env "MAINTENANCE_SHUTDOWN_DATE"

  def index(conn, _params) do
    conn
    |> html(render_react_app())
  end

  @doc """
  Adds the shutdown date as a meta tag to the given html document.
  The html is returned unchanged if the date is missing or not a valid ISO 8601 date.
  """
  def inject_shutdown_date(html, shutdown_date) when is_binary(shutdown_date) do
    case Date.from_iso8601(String.trim(shutdown_date)) do
      {:ok, date} ->
        meta = ~s(<meta name="wordcharts-shutdown-date" content="#{Date.to_iso8601(date)}">)
        String.replace(html, "</head>", meta <> "</head>", global: false)

      {:error, _reason} ->
        html
    end
  end

  def inject_shutdown_date(html, _shutdown_date), do: html

  defp render_react_app() do
    Application.app_dir(:wordcharts, "priv/static/webapp/index.html")
    |> File.read!()
    |> inject_shutdown_date(System.get_env(@shutdown_date_env))
  end
end
