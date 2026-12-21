defmodule WordchartsWeb.WebappControllerTest do
  use ExUnit.Case, async: true

  alias WordchartsWeb.WebappController

  @html "<html><head><title>wordcharts</title></head><body></body></html>"

  describe "inject_shutdown_date/2" do
    test "adds a meta tag for a valid date" do
      assert WebappController.inject_shutdown_date(@html, "2027-03-31") ==
               "<html><head><title>wordcharts</title>" <>
                 ~s(<meta name="wordcharts-shutdown-date" content="2027-03-31">) <>
                 "</head><body></body></html>"
    end

    test "leaves the html unchanged without a date" do
      assert WebappController.inject_shutdown_date(@html, nil) == @html
      assert WebappController.inject_shutdown_date(@html, "") == @html
    end

    test "ignores invalid dates" do
      assert WebappController.inject_shutdown_date(@html, "31.03.2027") == @html

      assert WebappController.inject_shutdown_date(@html, ~s|"><script>alert(1)</script>|) ==
               @html
    end
  end
end
