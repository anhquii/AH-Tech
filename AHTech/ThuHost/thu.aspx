<%@ Page Language="C#" %>
<%@ Import Namespace="System.IO" %>
<%@ Import Namespace="System.Net" %>
<%@ Import Namespace="System.Data.SqlClient" %>
<%@ Import Namespace="System.Configuration" %>
<script runat="server">
    // Trang thu host: in bon dong OK hoac LOI. Khong in chuoi ket noi.
    string Thu(Func<string> viec)
    {
        try { return "OK " + viec(); }
        catch (Exception e) { return "LOI: " + e.Message; }
    }

    string GoiRa()
    {
        var req = (HttpWebRequest)WebRequest.Create("https://generativelanguage.googleapis.com/");
        req.Timeout = 15000;
        try { using (var res = (HttpWebResponse)req.GetResponse()) return "(ma " + (int)res.StatusCode + ")"; }
        catch (WebException e)
        {
            // Co ma HTTP nghia la da ra toi Google
            var res = e.Response as HttpWebResponse;
            if (res == null) throw;
            return "(ma " + (int)res.StatusCode + ")";
        }
    }

    string GhiFile()
    {
        var folder = Server.MapPath("~/Uploads");
        Directory.CreateDirectory(folder);
        var file = Path.Combine(folder, "thu.txt");
        File.WriteAllText(file, "thu");
        var docLai = File.ReadAllText(file);
        File.Delete(file);
        if (docLai != "thu") throw new Exception("doc lai sai");
        return "";
    }

    string Csdl()
    {
        using (var db = new SqlConnection(ConfigurationManager.ConnectionStrings["AHTech"].ConnectionString))
        {
            db.Open();
            using (var cmd = new SqlCommand("SELECT @@VERSION", db))
                return "(" + ((string)cmd.ExecuteScalar()).Split('\n')[0].Trim() + ")";
        }
    }

    protected void Page_Load(object sender, EventArgs e)
    {
        Response.ContentType = "text/plain; charset=utf-8";
        Response.Write("HTTPS   : " + (Request.IsSecureConnection ? "OK" : "LOI: dang chay http") + "\n");
        Response.Write("GOI RA  : " + Thu(GoiRa) + "\n");
        Response.Write("GHI FILE: " + Thu(GhiFile) + "\n");
        Response.Write("CSDL    : " + Thu(Csdl) + "\n");
        Response.End();
    }
</script>
