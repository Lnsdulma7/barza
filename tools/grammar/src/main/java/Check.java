import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.PrintStream;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;
import java.util.Set;
import org.languagetool.JLanguageTool;
import org.languagetool.Languages;

/**
 * Lit sur l'entrée standard `pack\titem\tchemin\tlangue\ttexte` et écrit une ligne par problème de grammaire :
 * `pack\titem\tchemin\tlangue\tRÈGLE\tmessage\ttexte`. Règles de style et d'orthographe ignorées : l'orthographe est déjà
 * contrôlée par scripts/content-quality.ts, et les règles de style produisent trop de faux positifs sur des phrases isolées.
 */
public class Check {
  private static final Map<String, String> CODES = Map.of("en", "en-US", "fr", "fr", "es", "es", "it", "it", "de", "de-DE", "uk", "uk-UA", "ja", "ja-JP", "el", "el");
  private static final Set<String> IGNORED_CATEGORIES = Set.of("STYLE", "TYPOGRAPHY", "TYPOS", "REDUNDANCY", "PUNCTUATION", "CASING", "COLLOQUIALISMS", "WIKIPEDIA", "PLAIN_ENGLISH", "STYLE_ENGLISH");

  private static final Set<String> IGNORED_RULES = Set.of("POINTS_SUSPENSIONS_SPACE");

  public static void main(String[] args) throws Exception {
    PrintStream out = new PrintStream(System.out, true, StandardCharsets.UTF_8);
    Map<String, JLanguageTool> tools = new HashMap<>();
    BufferedReader in = new BufferedReader(new InputStreamReader(System.in, StandardCharsets.UTF_8));
    String line;
    int checked = 0;
    while ((line = in.readLine()) != null) {
      String[] f = line.split("\t", 5);
      if (f.length < 5 || !CODES.containsKey(f[3])) continue;
      JLanguageTool lt = tools.computeIfAbsent(f[3], c -> new JLanguageTool(Languages.getLanguageForShortCode(CODES.get(c))));
      checked++;
      for (var m : lt.check(f[4])) {
        String cat = m.getRule().getCategory().getId().toString();
        if (IGNORED_CATEGORIES.contains(cat) || IGNORED_RULES.contains(m.getRule().getId()) || m.getRule().isDictionaryBasedSpellingRule()) continue;
        out.println(String.join("\t", f[0], f[1], f[2], f[3], m.getRule().getId(), m.getMessage().replace('\n', ' '), f[4]));
      }
    }
    System.err.println(checked + " phrase(s) contrôlée(s)");
  }
}
