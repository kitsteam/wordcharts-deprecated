defmodule WordchartsWeb.WordControllerTest do
  use WordchartsWeb.ConnCase

  import Wordcharts.ChartsFixtures

  alias Wordcharts.Charts

  @create_attrs %{
    name: "some name"
  }

  @chart_attrs %{
    name: "some name",
    settings: %{},
    chart_type: "feedback"
  }

  setup %{conn: conn} do
    {:ok, conn: put_req_header(conn, "accept", "application/json")}
  end

  # Wordcharts is in read-only maintenance mode: no new words can be added.

  describe "create word" do
    test "is rejected in read-only mode", %{conn: conn} do
      chart = chart_fixture(@chart_attrs)

      conn = post(conn, Routes.word_path(conn, :create, chart.id), word: @create_attrs)

      assert json_response(conn, 403)["errors"]["detail"] =~ "read-only"
      assert Charts.list_words(chart.id) == []
    end
  end

  describe "create multiple words" do
    test "is rejected in read-only mode", %{conn: conn} do
      chart = chart_fixture(@chart_attrs)

      conn =
        post(conn, Routes.word_path(conn, :create, chart.id),
          words: [@create_attrs, @create_attrs]
        )

      assert json_response(conn, 403)
      assert Charts.list_words(chart.id) == []
    end
  end
end
