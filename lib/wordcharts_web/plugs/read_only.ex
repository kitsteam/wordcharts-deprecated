defmodule WordchartsWeb.Plugs.ReadOnly do
  @moduledoc """
  Wordcharts is in maintenance mode: existing charts can still be read,
  but every request that would create or modify a resource is rejected.
  """
  import Plug.Conn

  @read_methods ["GET", "HEAD", "OPTIONS"]

  def init(opts), do: opts

  def call(%Plug.Conn{method: method} = conn, _opts) when method in @read_methods, do: conn

  def call(conn, _opts) do
    conn
    |> put_status(:forbidden)
    |> Phoenix.Controller.json(%{
      errors: %{detail: "Wordcharts is in read-only maintenance mode"}
    })
    |> halt()
  end
end
