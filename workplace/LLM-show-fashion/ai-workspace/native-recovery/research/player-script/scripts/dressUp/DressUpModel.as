package dressUp
{
   import data.ClothesData;
   import flash.utils.Dictionary;
   import nudeModel.SkinManager;
   
   public class DressUpModel
   {
      
      private static var _configuration:Dictionary;
      
      public static const CLOTHES_UP:String = "1";
      
      public static const CLOTHES_DOWN:String = "2";
      
      public static const HAND_LEFT:String = "5";
      
      public static const HAND_RIGHT:String = "8";
      
      public static const SOCKS:String = "6";
      
      public static const SHOES:String = "7";
      
      public static const BACK_HAIR:String = "10";
      
      public static const BACK_LAYER:String = "1";
      
      public static const ARM_RIGHT_UP_LAYER:String = "2";
      
      public static const ARM_RIGHT_DOWN_LAYER:String = "3";
      
      public static const ARM_LEFT_UP_LAYER:String = "4";
      
      public static const ARM_LEFT_DOWN_LAYER:String = "5";
      
      public static const TRUNK_DOWN_LAYER:String = "6";
      
      public static const BUTTOCKS_DOWN_LAYER:String = "7";
      
      public static const LEG_RIGHT_LAYER:String = "8";
      
      public static const LEG_LEFT_LAYER:String = "9";
      
      public static const BUTTOCKS_UP_LAYER:String = "10";
      
      public static const TRUNK_UP_LAYER:String = "11";
      
      public static const FACE_LAYER:String = "12";
      
      public static const FRONT_LAYER:String = "13";
      
      private var _nowClothesData:Dictionary;
      
      public function DressUpModel()
      {
         super();
         this.initDic();
      }
      
      public static function getRenderNameByPart(param1:String) : String
      {
         return _configuration[param1]["layer"];
      }
      
      public static function getConfigByPart(param1:String) : Object
      {
         return _configuration[param1];
      }
      
      public static function getAllPartNames(param1:String) : Array
      {
         var _loc3_:String = null;
         var _loc2_:Array = [];
         for(_loc3_ in _configuration)
         {
            if(_configuration[_loc3_]["clothes_type"] == param1)
            {
               _loc2_.push(_configuration[_loc3_]);
            }
         }
         return _loc2_;
      }
      
      public static function testSuit(param1:Dictionary) : Boolean
      {
         var _loc2_:ClothesData = param1[CLOTHES_UP];
         var _loc3_:ClothesData = param1[CLOTHES_DOWN];
         if(Boolean(_loc2_) && Boolean(_loc3_))
         {
            return _loc2_.clothesID == _loc3_.clothesID;
         }
         return false;
      }
      
      public static function getSuit(param1:String, param2:Dictionary) : ClothesData
      {
         var _loc3_:ClothesData = null;
         if(param1 == CLOTHES_UP)
         {
            _loc3_ = param2[CLOTHES_DOWN];
         }
         else if(param1 == CLOTHES_DOWN)
         {
            _loc3_ = param2[CLOTHES_UP];
         }
         return _loc3_;
      }
      
      public function get nowClothesData() : Dictionary
      {
         return this._nowClothesData;
      }
      
      private function initDic() : void
      {
         _configuration = new Dictionary();
         this._nowClothesData = new Dictionary();
         _configuration["p5250"] = {
            "clothes_type":BACK_HAIR,
            "skin":SkinManager.HEAD_SKIN,
            "layer":BACK_LAYER,
            "depth":"5250"
         };
         _configuration["p5458"] = {
            "clothes_type":CLOTHES_UP,
            "skin":SkinManager.CHEST_SKIN,
            "layer":BACK_LAYER,
            "depth":"5458"
         };
         _configuration["p5455"] = {
            "clothes_type":CLOTHES_UP,
            "skin":SkinManager.ABDOMEN_SKIN,
            "layer":BACK_LAYER,
            "depth":"5455"
         };
         _configuration["p5452"] = {
            "clothes_type":CLOTHES_UP,
            "skin":SkinManager.BUTTOCKS_SKIN,
            "layer":BACK_LAYER,
            "depth":"5452"
         };
         _configuration["p5860"] = {
            "clothes_type":CLOTHES_UP,
            "skin":SkinManager.ARM_LEFT_DOWN_SKIN,
            "layer":ARM_LEFT_DOWN_LAYER,
            "depth":"5860"
         };
         _configuration["p5830"] = {
            "clothes_type":HAND_LEFT,
            "skin":SkinManager.HAND_LEFT_SKIN,
            "layer":ARM_LEFT_DOWN_LAYER,
            "depth":"5830"
         };
         _configuration["p5750"] = {
            "clothes_type":CLOTHES_UP,
            "skin":SkinManager.ARM_LEFT_UP_SKIN,
            "layer":ARM_LEFT_UP_LAYER,
            "depth":"5750"
         };
         _configuration["p5660"] = {
            "clothes_type":CLOTHES_UP,
            "skin":SkinManager.ARM_RIGHT_DOWN_SKIN,
            "layer":ARM_RIGHT_DOWN_LAYER,
            "depth":"5660"
         };
         _configuration["p5630"] = {
            "clothes_type":HAND_RIGHT,
            "skin":SkinManager.HAND_RIGHT_SKIN,
            "layer":ARM_RIGHT_DOWN_LAYER,
            "depth":"5630"
         };
         _configuration["p5550"] = {
            "clothes_type":CLOTHES_UP,
            "skin":SkinManager.ARM_RIGHT_UP_SKIN,
            "layer":ARM_RIGHT_UP_LAYER,
            "depth":"5550"
         };
         _configuration["p6058"] = {
            "clothes_type":CLOTHES_UP,
            "skin":SkinManager.NECK_SKIN,
            "layer":TRUNK_DOWN_LAYER,
            "depth":"6058"
         };
         _configuration["p6055"] = {
            "clothes_type":CLOTHES_UP,
            "skin":SkinManager.CHEST_SKIN,
            "layer":TRUNK_DOWN_LAYER,
            "depth":"6055"
         };
         _configuration["p6052"] = {
            "clothes_type":CLOTHES_UP,
            "skin":SkinManager.ABDOMEN_SKIN,
            "layer":TRUNK_DOWN_LAYER,
            "depth":"6052"
         };
         _configuration["p6051"] = {
            "clothes_type":CLOTHES_UP,
            "skin":SkinManager.BUTTOCKS_SKIN,
            "layer":TRUNK_DOWN_LAYER,
            "depth":"6051"
         };
         _configuration["p6150"] = {
            "clothes_type":CLOTHES_DOWN,
            "skin":SkinManager.BUTTOCKS_SKIN,
            "layer":BUTTOCKS_DOWN_LAYER,
            "depth":"6150"
         };
         _configuration["p6358"] = {
            "clothes_type":SOCKS,
            "skin":SkinManager.LEG_LEFT_UP_SKIN,
            "layer":LEG_LEFT_LAYER,
            "depth":"6358"
         };
         _configuration["p6355"] = {
            "clothes_type":SOCKS,
            "skin":SkinManager.LEG_LEFT_DOWN_SKIN,
            "layer":LEG_LEFT_LAYER,
            "depth":"6355"
         };
         _configuration["p6352"] = {
            "clothes_type":SOCKS,
            "skin":SkinManager.FOOT_LEFT_SKIN,
            "layer":LEG_LEFT_LAYER,
            "depth":"6352"
         };
         _configuration["p6258"] = {
            "clothes_type":SOCKS,
            "skin":SkinManager.LEG_RIGHT_UP_SKIN,
            "layer":LEG_RIGHT_LAYER,
            "depth":"6258"
         };
         _configuration["p6255"] = {
            "clothes_type":SOCKS,
            "skin":SkinManager.LEG_RIGHT_DOWN_SKIN,
            "layer":LEG_RIGHT_LAYER,
            "depth":"6255"
         };
         _configuration["p6252"] = {
            "clothes_type":SOCKS,
            "skin":SkinManager.FOOT_RIGHT_SKIN,
            "layer":LEG_RIGHT_LAYER,
            "depth":"6252"
         };
         _configuration["p6556"] = {
            "clothes_type":CLOTHES_DOWN,
            "skin":SkinManager.LEG_LEFT_UP_SKIN,
            "layer":LEG_LEFT_LAYER,
            "depth":"6556"
         };
         _configuration["p6553"] = {
            "clothes_type":CLOTHES_DOWN,
            "skin":SkinManager.LEG_LEFT_DOWN_SKIN,
            "layer":LEG_LEFT_LAYER,
            "depth":"6553"
         };
         _configuration["p6456"] = {
            "clothes_type":CLOTHES_DOWN,
            "skin":SkinManager.LEG_RIGHT_UP_SKIN,
            "layer":LEG_RIGHT_LAYER,
            "depth":"6456"
         };
         _configuration["p6453"] = {
            "clothes_type":CLOTHES_DOWN,
            "skin":SkinManager.LEG_RIGHT_DOWN_SKIN,
            "layer":LEG_RIGHT_LAYER,
            "depth":"6453"
         };
         _configuration["p6758"] = {
            "clothes_type":SHOES,
            "skin":SkinManager.FOOT_LEFT_SKIN,
            "layer":LEG_LEFT_LAYER,
            "depth":"6758"
         };
         _configuration["p6755"] = {
            "clothes_type":SHOES,
            "skin":SkinManager.LEG_LEFT_UP_SKIN,
            "layer":LEG_LEFT_LAYER,
            "depth":"6755"
         };
         _configuration["p6752"] = {
            "clothes_type":SHOES,
            "skin":SkinManager.LEG_LEFT_DOWN_SKIN,
            "layer":LEG_LEFT_LAYER,
            "depth":"6752"
         };
         _configuration["p6658"] = {
            "clothes_type":SHOES,
            "skin":SkinManager.FOOT_RIGHT_SKIN,
            "layer":LEG_RIGHT_LAYER,
            "depth":"6658"
         };
         _configuration["p6655"] = {
            "clothes_type":SHOES,
            "skin":SkinManager.LEG_RIGHT_UP_SKIN,
            "layer":LEG_RIGHT_LAYER,
            "depth":"6655"
         };
         _configuration["p6652"] = {
            "clothes_type":SHOES,
            "skin":SkinManager.LEG_RIGHT_DOWN_SKIN,
            "layer":LEG_RIGHT_LAYER,
            "depth":"6652"
         };
         _configuration["p6956"] = {
            "clothes_type":CLOTHES_DOWN,
            "skin":SkinManager.LEG_LEFT_UP_SKIN,
            "layer":LEG_LEFT_LAYER,
            "depth":"6956"
         };
         _configuration["p6953"] = {
            "clothes_type":CLOTHES_DOWN,
            "skin":SkinManager.LEG_LEFT_DOWN_SKIN,
            "layer":LEG_LEFT_LAYER,
            "depth":"6953"
         };
         _configuration["p6856"] = {
            "clothes_type":CLOTHES_DOWN,
            "skin":SkinManager.LEG_RIGHT_UP_SKIN,
            "layer":LEG_RIGHT_LAYER,
            "depth":"6856"
         };
         _configuration["p6853"] = {
            "clothes_type":CLOTHES_DOWN,
            "skin":SkinManager.LEG_RIGHT_DOWN_SKIN,
            "layer":LEG_RIGHT_LAYER,
            "depth":"6853"
         };
         _configuration["p7250"] = {
            "clothes_type":CLOTHES_DOWN,
            "skin":SkinManager.BUTTOCKS_SKIN,
            "layer":BUTTOCKS_UP_LAYER,
            "depth":"7250"
         };
         _configuration["p7156"] = {
            "clothes_type":CLOTHES_DOWN,
            "skin":SkinManager.LEG_LEFT_UP_SKIN,
            "layer":LEG_LEFT_LAYER,
            "depth":"7156"
         };
         _configuration["p7153"] = {
            "clothes_type":CLOTHES_DOWN,
            "skin":SkinManager.LEG_LEFT_DOWN_SKIN,
            "layer":LEG_LEFT_LAYER,
            "depth":"7153"
         };
         _configuration["p7056"] = {
            "clothes_type":CLOTHES_DOWN,
            "skin":SkinManager.LEG_RIGHT_UP_SKIN,
            "layer":LEG_RIGHT_LAYER,
            "depth":"7056"
         };
         _configuration["p7053"] = {
            "clothes_type":CLOTHES_DOWN,
            "skin":SkinManager.LEG_RIGHT_DOWN_SKIN,
            "layer":LEG_RIGHT_LAYER,
            "depth":"7053"
         };
         _configuration["p7358"] = {
            "clothes_type":CLOTHES_UP,
            "skin":SkinManager.NECK_SKIN,
            "layer":TRUNK_UP_LAYER,
            "depth":"7358"
         };
         _configuration["p7355"] = {
            "clothes_type":CLOTHES_UP,
            "skin":SkinManager.CHEST_SKIN,
            "layer":TRUNK_UP_LAYER,
            "depth":"7355"
         };
         _configuration["p7352"] = {
            "clothes_type":CLOTHES_UP,
            "skin":SkinManager.ABDOMEN_SKIN,
            "layer":TRUNK_UP_LAYER,
            "depth":"7352"
         };
         _configuration["p7351"] = {
            "clothes_type":CLOTHES_UP,
            "skin":SkinManager.BUTTOCKS_SKIN,
            "layer":TRUNK_UP_LAYER,
            "depth":"7351"
         };
      }
   }
}

