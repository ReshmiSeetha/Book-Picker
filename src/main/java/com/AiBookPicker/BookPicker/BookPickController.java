package com.AiBookPicker.BookPicker;


import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.prompt.PromptTemplate;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
public class BookPickController {
    final private ChatClient chatClient;

    public BookPickController(ChatClient.Builder builder) {
        this.chatClient = builder.build();
    }

    @GetMapping("api/genreList")
    public List<String> genreList(){
        //GenreList Template
        String gTemplate = """
                List me 10 book genres
                response format should be:
                <Genre1>
                <Genre2>
                <Genre3>
                """;
        PromptTemplate promptTemplate = PromptTemplate
                .builder()
                .template(gTemplate)
                .build();
        Prompt prompt = promptTemplate.create();

        String result = chatClient.prompt(prompt).call().content();

        assert result != null;
        return List.of(result);
    }

    @GetMapping("/api/genre")
    public String genreTypeSpecific(@RequestParam String type){

        //Prompt Template
        String tempt= """
                I need a book in {type} genre with good rating in good reads,
                it should be a book which is recommended by most of the people or other Authors
                
                response format should be:
                Book Name:<book>
                Author:<author>
                Released Year:<year>
                Good Reads Rating:<rating>
                Popular Review by other Author:<Their Name : Content>
                Why you should read it:<Tell why the reader should read it in a bookstagram way with one line>
                """;

        PromptTemplate template = PromptTemplate
                .builder()
                .template(tempt)
                .build();
        Prompt prompt = template.create(Map.of("type", type));

        String result = chatClient
                .prompt(prompt)
                .call()
                .content();

        return result;
    }
    @GetMapping("api/author")
    public String authorBook(){
        //GenreList Template
        String authorTemplate = """
                Give me a best book of an Author
                response format should be:
                Book Name:<book>
                Author:<author>
                Released Year:<year>
                Good Reads Rating:<rating>
                Why this Author is Suggested:<answer only in few lines>
                """;
        PromptTemplate promptTemplate = PromptTemplate
                .builder()
                .template(authorTemplate)
                .build();
        Prompt prompt = promptTemplate.create();

        String result = chatClient.prompt(prompt).call().content();

        assert result != null;
        return result;
    }
}
