import asyncio

from sqlalchemy import select, delete
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import AsyncSessionLocal
from app.features.coding.model import (
    CodingQuestion,
    CodingTestCase,
    CodingLanguage,
)
from app.features.aptitude.model import Difficulty


QUESTIONS = [
    {
        "title": "N-Queens Solver",
        "language": CodingLanguage.JAVA,
        "difficulty": Difficulty.HARD,
        "description": "Given an integer n, return the total number of distinct solutions to the n-queens puzzle using backtracking.",
        "starter_code": """public class Solution {

    public static int solve(int n) {

        // Write your code here

    }

}""",
        "marks": 15,
        "test_cases": [
            ("4", "2", False),
            ("1", "1", False),
            ("5", "10", False),
            ("2", "0", True),
            ("3", "0", True),
        ],
    },
    {
        "title": "Group Words by Anagrams",
        "language": CodingLanguage.JAVA,
        "difficulty": Difficulty.MEDIUM,
        "description": "Given an array of lowercase strings, group all anagrams together. Return the groups ordered by the position at which each group's first word first appears in the input array; within each group, preserve the original relative order of the words.",
        "starter_code": """import java.util.*;

public class Solution {

    public static List<List<String>> solve(String[] words) {

        // Write your code here

    }

}""",
        "marks": 10,
        "test_cases": [
            ('["eat","tea","tan","ate","nat","bat"]', "[[eat,tea,ate],[tan,nat],[bat]]", False),
            ('["abc","bca","cab"]', "[[abc,bca,cab]]", False),
            ('["a","b"]', "[[a],[b]]", False),
            ("[]", "[]", True),
            ('["","",""]', "[[, , ]]", True),
        ],
    },
    {
        "title": "Top K Frequent Elements",
        "language": CodingLanguage.JAVA,
        "difficulty": Difficulty.MEDIUM,
        "description": "Given an integer array and an integer k, return the k most frequent elements. Order the result by frequency in descending order; if two elements have the same frequency, order them by value in ascending order.",
        "starter_code": """public class Solution {

    public static int[] solve(int[] nums, int k) {

        // Write your code here

    }

}""",
        "marks": 10,
        "test_cases": [
            ("[1,1,1,2,2,3], 2", "[1,2]", False),
            ("[1], 1", "[1]", False),
            ("[4,4,5,5,5,6], 1", "[5]", False),
            ("[7,7,8,8,9], 2", "[7,8]", True),
            ("[10,20,30], 3", "[10,20,30]", True),
        ],
    },
    {
        "title": "LFU Cache Implementation",
        "language": CodingLanguage.JAVA,
        "difficulty": Difficulty.HARD,
        "description": 'Design and implement an LFU (Least Frequently Used) cache with the given capacity, supporting get(key) and put(key, value) operations. Evict the least frequently used key when the cache exceeds capacity; break ties between equally-frequent keys by evicting the least recently used among them. capacity is the cache size. operations and values are parallel arrays describing the sequence of calls: for a "put" operation, the corresponding values entry is [key, value]; for a "get" operation, it is [key]. Return one String per operation: null for every "put", and for every "get" the retrieved value as a string (or "-1" if the key is not present).',
        "starter_code": """public class Solution {

    public static String[] solve(int capacity, String[] operations, int[][] values) {

        // Write your code here

    }

}""",
        "marks": 15,
        "test_cases": [
            ('2, ["put","put","get","put","get","get"], [[1,1],[2,2],[1],[3,3],[2],[3]]', "[null,null,1,null,-1,3]", False),
            ('2, ["put","get"], [[1,10],[1]]', "[null,10]", False),
            ('2, ["put","put","get","get"], [[1,1],[2,2],[2],[1]]', "[null,null,2,1]", False),
            ('2, ["get"], [[5]]', "[-1]", True),
            ('3, ["put","put","put","get","put","get","get"], [[1,1],[2,2],[3,3],[1],[4,4],[2],[4]]', "[null,null,null,1,null,-1,4]", True),
        ],
    },
    {
        "title": "Kth Smallest Element in a BST",
        "language": CodingLanguage.JAVA,
        "difficulty": Difficulty.MEDIUM,
        "description": "Given a Binary Search Tree encoded as a level-order (breadth-first) integer array — where -999999999 marks a missing child — and an integer k, return the kth smallest value in the tree. Reconstruct the tree yourself using a queue of nodes still needing children.",
        "starter_code": """public class Solution {

    public static int solve(int[] tree, int k) {

        // Write your code here

    }

}""",
        "marks": 10,
        "test_cases": [
            ("[3,1,4,-999999999,2], 1", "1", False),
            ("[5,3,6,2,4,-999999999,-999999999,1], 3", "3", False),
            ("[2,1,3], 2", "2", False),
            ("[1], 1", "1", True),
            ("[4,2,6,1,3,5,7], 7", "7", True),
        ],
    },
    {
        "title": "Binary Tree Level Order Traversal",
        "language": CodingLanguage.JAVA,
        "difficulty": Difficulty.HARD,
        "description": "Given a binary tree encoded as a level-order integer array where -999999999 marks a missing child, reconstruct the tree and return its level-order traversal as a list of levels.",
        "starter_code": """import java.util.*;

public class Solution {

    public static List<List<Integer>> solve(int[] tree) {

        // Write your code here

    }

}""",
        "marks": 15,
        "test_cases": [
            ("[3,9,20,-999999999,-999999999,15,7]", "[[3],[9,20],[15,7]]", False),
            ("[1]", "[[1]]", False),
            ("[1,2,3]", "[[1],[2,3]]", False),
            ("[]", "[]", True),
            ("[1,2,3,4,-999999999,-999999999,5]", "[[1],[2,3],[4,5]]", True),
        ],
    },
    {
        "title": "Top K Frequent Numbers",
        "language": CodingLanguage.PYTHON,
        "difficulty": Difficulty.MEDIUM,
        "description": "Given a list of integers and an integer k, return the k most frequent elements. Order the result by frequency in descending order; if two elements have the same frequency, order them by value in ascending order.",
        "starter_code": """def solve(nums, k):
    # Write your code here
    pass""",
        "marks": 10,
        "test_cases": [
            ("[1,1,1,2,2,3], 2", "[1,2]", False),
            ("[4,4,5,6,6,6], 1", "[6]", False),
            ("[7], 1", "[7]", False),
            ("[2,3,2,4,4,5], 2", "[2,4]", True),
            ("[10,20,30], 3", "[10,20,30]", True),
        ],
    },
    {
        "title": "Maximum Path Sum in Binary Tree",
        "language": CodingLanguage.PYTHON,
        "difficulty": Difficulty.HARD,
        "description": "Given a binary tree encoded as a level-order list where None marks a missing child, return the maximum path sum. A path may start and end at any nodes but every adjacent pair must be connected.",
        "starter_code": """class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def solve(tree):
    # Write your code here
    pass""",
        "marks": 15,
        "test_cases": [
            ("[1,2,3]", "6", False),
            ("[-10,9,20,None,None,15,7]", "42", False),
            ("[2,-1]", "2", False),
            ("[-3]", "-3", True),
            ("[5,4,8,11,None,13,4,7,2,None,None,None,1]", "48", True),
        ],
    },
    {
        "title": "Top K Frequent Elements",
        "language": CodingLanguage.CPP,
        "difficulty": Difficulty.MEDIUM,
        "description": "Given a vector of integers and an integer k, return the k most frequent elements. Order the result by frequency in descending order; if two elements have the same frequency, order them by value in ascending order.",
        "starter_code": """#include <bits/stdc++.h>
using namespace std;

vector<int> solve(vector<int>& nums, int k)
{
    // Write your code here
}""",
        "marks": 10,
        "test_cases": [
            ("6\n1 1 1 2 2 3\n2", "1 2", False),
            ("1\n1\n1", "1", False),
            ("6\n4 4 5 5 5 6\n1", "5", False),
            ("5\n7 7 8 8 9\n2", "7 8", True),
            ("3\n10 20 30\n3", "10 20 30", True),
        ],
    },
    {
        "title": "Range Sum Query with Updates",
        "language": CodingLanguage.CPP,
        "difficulty": Difficulty.HARD,
        "description": "Implement a data structure supporting point updates and range sum queries on an integer array nums. Type 1 sets nums[a] = b. Type 2 queries the sum of nums[a..b] inclusive.",
        "starter_code": """#include <bits/stdc++.h>
using namespace std;

vector<long long> solve(vector<int>& nums, vector<vector<int>>& operations)
{
    // Write your code here
}""",
        "marks": 15,
        "test_cases": [
            ("[1,3,5], [[2,0,2],[1,1,2],[2,0,2]]", "[9,8]", False),
            ("[5], [[2,0,0]]", "[5]", False),
            ("[2,4], [[1,0,6],[2,0,1]]", "[10]", False),
            ("[0], [[1,0,5],[2,0,0]]", "[5]", True),
            ("[1,2,3,4], [[2,1,3]]", "[9]", True),
        ],
    },
    {
        "title": "Implement Trie Search",
        "language": CodingLanguage.CPP,
        "difficulty": Difficulty.HARD,
        "description": 'Implement a Trie supporting insert, search, and startsWith operations. Return results only for search and startsWith operations.',
        "starter_code": """#include <bits/stdc++.h>
using namespace std;

vector<int> solve(vector<string>& operations, vector<string>& values)
{
    // Write your code here
}""",
        "marks": 15,
        "test_cases": [
            ('["insert","search","search","startsWith"], ["apple","apple","app","app"]', "[1,0,1]", False),
            ('["insert","insert","search"], ["cat","car","car"]', "[1]", False),
            ('["insert","startsWith"], ["hello","he"]', "[1]", False),
            ('["search"], ["abc"]', "[0]", True),
            ('["insert","startsWith"], ["a","a"]', "[1]", True),
        ],
    },
    {
        "title": "Binary Tree Maximum Width",
        "language": CodingLanguage.CPP,
        "difficulty": Difficulty.HARD,
        "description": "Given a binary tree encoded as a level-order vector where -999999999 marks a missing child, return the maximum width among all levels using complete-binary-tree positions.",
        "starter_code": """#include <bits/stdc++.h>
using namespace std;

int solve(vector<int>& tree)
{
    // Write your code here
}""",
        "marks": 15,
        "test_cases": [
            ("[1,3,2,5,3,-999999999,9]", "4", False),
            ("[1,3,-999999999,5,3]", "2", False),
            ("[1]", "1", False),
            ("[]", "0", True),
            ("[1,2,3,4,-999999999,-999999999,5]", "4", True),
        ],
    },
    {
        "title": "Sort Array in Ascending Order",
        "language": CodingLanguage.C,
        "difficulty": Difficulty.EASY,
        "description": 'Given an integer array and its size, return the array sorted in ascending order, formatted as a space-separated string, e.g. "1 2 3 4 5".',
        "starter_code": """#include <stdio.h>
#include <stdlib.h>

char* solve(int arr[], int n)
{
    // Write your code here
}""",
        "marks": 5,
        "test_cases": [
            ("5\n5 3 1 4 2", "1 2 3 4 5", False),
            ("4\n9 7 8 6", "6 7 8 9", False),
            ("3\n2 2 1", "1 2 2", False),
            ("1\n10", "10", True),
            ("0", "", True),
        ],
    },
    {
        "title": "Two Sum Indices",
        "language": CodingLanguage.C,
        "difficulty": Difficulty.MEDIUM,
        "description": 'Given an integer array, its size, and a target value, return the indices of two distinct elements whose sum equals the target, formatted as "i j" with i < j.',
        "starter_code": """#include <stdio.h>
#include <stdlib.h>

char* solve(int arr[], int n, int target)
{
    // Write your code here
}""",
        "marks": 10,
        "test_cases": [
            ("4\n2 7 11 15\n9", "0 1", False),
            ("3\n3 2 4\n6", "1 2", False),
            ("2\n3 3\n6", "0 1", False),
            ("4\n-3 4 3 90\n0", "0 2", True),
            ("3\n1000000 -1 1\n0", "1 2", True),
        ],
    },
    {
        "title": "Product of Array Except Self",
        "language": CodingLanguage.C,
        "difficulty": Difficulty.MEDIUM,
        "description": "Given an integer array, return an array where each element is the product of all other elements except itself, formatted as a space-separated string. Do not use division.",
        "starter_code": """#include <stdio.h>
#include <stdlib.h>

char* solve(int arr[], int n)
{
    // Write your code here
}""",
        "marks": 10,
        "test_cases": [
            ("4\n1 2 3 4", "24 12 8 6", False),
            ("5\n-1 1 0 -3 3", "0 0 9 0 0", False),
            ("2\n2 3", "3 2", False),
            ("1\n5", "1", True),
            ("2\n0 0", "0 0", True),
        ],
    },
    {
        "title": "Spiral Matrix Traversal",
        "language": CodingLanguage.C,
        "difficulty": Difficulty.MEDIUM,
        "description": "Given a matrix flattened into a 1D row-major array mat, along with row and column counts, return all elements in spiral order as a space-separated string.",
        "starter_code": """#include <stdio.h>
#include <stdlib.h>

char* solve(int rows, int cols, int mat[])
{
    // Write your code here
}""",
        "marks": 10,
        "test_cases": [
            ("3\n3\n[1,2,3,4,5,6,7,8,9]", "1 2 3 6 9 8 7 4 5", False),
            ("1\n4\n[1,2,3,4]", "1 2 3 4", False),
            ("3\n1\n[1,2,3]", "1 2 3", False),
            ("1\n1\n[1]", "1", True),
            ("3\n2\n[1,2,3,4,5,6]", "1 2 4 6 5 3", True),
        ],
    },
    {
        "title": "Rotate Square Matrix",
        "language": CodingLanguage.C,
        "difficulty": Difficulty.MEDIUM,
        "description": 'Given an N x N matrix flattened into a 1D row-major array, rotate it 90 degrees clockwise and return it formatted as a bracket-nested string.',
        "starter_code": """#include <stdio.h>
#include <stdlib.h>

char* solve(int n, int mat[])
{
    // Write your code here
}""",
        "marks": 10,
        "test_cases": [
            ("2\n[1,2,3,4]", "[[3,1],[4,2]]", False),
            ("1\n[1]", "[[1]]", False),
            ("3\n[1,2,3,4,5,6,7,8,9]", "[[7,4,1],[8,5,2],[9,6,3]]", False),
            ("2\n[5,6,7,8]", "[[7,5],[8,6]]", True),
            ("3\n[2,4,6,8,10,12,14,16,18]", "[[14,8,2],[16,10,4],[18,12,6]]", True),
        ],
    },
    {
        "title": "Strongly Connected Components Count",
        "language": CodingLanguage.C,
        "difficulty": Difficulty.HARD,
        "description": "Given a directed graph with n nodes represented by a flattened row-major adjacency matrix, return the number of strongly connected components.",
        "starter_code": """#include <stdio.h>

int solve(int n, int graph[])
{
    // Write your code here
}""",
        "marks": 15,
        "test_cases": [
            ("3\n[0,1,0,0,0,1,1,0,0]", "1", False),
            ("4\n[0,1,0,0,0,0,1,0,0,0,0,0,0,0,0,0]", "4", False),
            ("2\n[0,1,1,0]", "1", False),
            ("1\n[0]", "1", True),
            ("5\n[0,1,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,1,0,0,0,0,0,0,0]", "3", True),
        ],
    },
    {
        "title": "Merge Overlapping Intervals",
        "language": CodingLanguage.C,
        "difficulty": Difficulty.MEDIUM,
        "description": 'Given intervals flattened into a 1D array of interleaved start,end pairs, merge all overlapping intervals and return the merged intervals formatted as a bracket-nested string with no spaces.',
        "starter_code": """#include <stdio.h>
#include <stdlib.h>

char* solve(int intervals[], int count)
{
    // Write your code here
}""",
        "marks": 10,
        "test_cases": [
            ("[1,3,2,6,8,10,15,18]", "[[1,6],[8,10],[15,18]]", False),
            ("[1,4,4,5]", "[[1,5]]", False),
            ("[5,7,8,10]", "[[5,7],[8,10]]", False),
            ("[]", "[]", True),
            ("[1,10,2,3,4,5]", "[[1,10]]", True),
        ],
    },
    {
        "title": "Word Ladder Length",
        "language": CodingLanguage.C,
        "difficulty": Difficulty.HARD,
        "description": "Given a begin word, an end word, and a comma-separated dictionary string, return the length of the shortest transformation sequence where only one character changes at each step.",
        "starter_code": """#include <stdio.h>

int solve(char beginWord[], char endWord[], char wordListStr[])
{
    // Write your code here
}""",
        "marks": 15,
        "test_cases": [
            ("hit\ncog\nhot,dot,dog,lot,log,cog", "5", False),
            ("hit\ncog\nhot,dot,dog,lot,log", "0", False),
            ("a\nc\na,b,c", "2", False),
            ("red\ntax\nted,tex,red,tax,tad,den,rex,pee", "4", True),
            ("same\nsame\nsame", "1", True),
        ],
    },
    {
        "title": "Minimum Cost to Connect All Points",
        "language": CodingLanguage.C,
        "difficulty": Difficulty.HARD,
        "description": "Given points flattened into a 1D array of interleaved x,y coordinates, return the minimum cost required to connect all points using Manhattan distance.",
        "starter_code": """#include <stdio.h>

int solve(int points[], int count)
{
    // count is the total number of integers in points,
    // so the number of points is count / 2.

    // Write your code here
}""",
        "marks": 15,
        "test_cases": [
            ("[0,0,2,2,3,10,5,2,7,0]", "20", False),
            ("[3,12,-2,5,-4,1]", "18", False),
            ("[0,0]", "0", False),
            ("[1,1,1,1]", "0", True),
            ("[-1,-1,1,1,2,3]", "7", True),
        ],
    },
    {
        "title": "Maximum Path Sum in Binary Tree",
        "language": CodingLanguage.C,
        "difficulty": Difficulty.HARD,
        "description": "Given a binary tree encoded as a level-order integer array tree of length n where -999999999 marks a missing child, return the maximum path sum.",
        "starter_code": """#include <stdio.h>

int solve(int tree[], int n)
{
    // Write your code here
}""",
        "marks": 15,
        "test_cases": [
            ("[1,2,3]", "6", False),
            ("[-10,9,20,-999999999,-999999999,15,7]", "42", False),
            ("[2,-1]", "2", False),
            ("[-3]", "-3", True),
            ("[5,4,8,11,-999999999,13,4,7,2,-999999999,-999999999,-999999999,1]", "48", True),
        ],
    },
    {
        "title": "Merge K Sorted Linked Lists",
        "language": CodingLanguage.C,
        "difficulty": Difficulty.HARD,
        "description": 'Given a string listsStr encoding k sorted lists separated by "|" with nodes within each list separated by "->", merge them into one sorted list and return it in the same format.',
        "starter_code": """#include <stdio.h>
#include <stdlib.h>

char* solve(char listsStr[])
{
    // Write your code here
}""",
        "marks": 15,
        "test_cases": [
            ("1->4->5|1->3->4|2->6", "1->1->2->3->4->4->5->6", False),
            ("|", "", False),
            ("5|1->2->3", "1->2->3->5", False),
            ("", "", True),
            ("-3->-1|0|2->2->2", "-3->-1->0->2->2->2", True),
        ],
    },
]


async def update_questions():
    async with AsyncSessionLocal() as db:
        try:
            updated = 0

            for data in QUESTIONS:
                result = await db.execute(
                    select(CodingQuestion).where(
                        CodingQuestion.title == data["title"],
                        CodingQuestion.language == data["language"],
                    )
                )

                question = result.scalar_one_or_none()

                if question is None:
                    print(
                        f"❌ NOT FOUND: "
                        f"{data['title']} [{data['language'].value}]"
                    )
                    continue

                # Keep the existing question ID.
                question.difficulty = data["difficulty"]
                question.description = data["description"]
                question.starter_code = data["starter_code"]
                question.marks = data["marks"]

                # Remove old test cases.
                await db.execute(
                    delete(CodingTestCase).where(
                        CodingTestCase.coding_question_id == question.id
                    )
                )

                # Add new test cases.
                for input_value, expected_output, is_hidden in data["test_cases"]:
                    db.add(
                        CodingTestCase(
                            coding_question_id=question.id,
                            input=input_value,
                            expected_output=expected_output,
                            is_hidden=is_hidden,
                        )
                    )

                updated += 1

                print(
                    f"✅ Updated: "
                    f"{question.id} - "
                    f"{question.title} "
                    f"[{question.language.value}]"
                )

            await db.commit()

            print()
            print("=" * 60)
            print(f"UPDATED: {updated}/{len(QUESTIONS)} QUESTIONS")
            print("=" * 60)

        except Exception:
            await db.rollback()
            raise


if __name__ == "__main__":
    asyncio.run(update_questions())