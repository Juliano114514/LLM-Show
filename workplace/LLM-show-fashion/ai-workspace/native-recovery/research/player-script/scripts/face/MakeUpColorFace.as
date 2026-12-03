package face
{
   import com.tencent.qqshow.bone.IFaceItemFinder;
   import flash.display.DisplayObject;
   import flash.display.DisplayObjectContainer;
   import flash.display.Sprite;
   import flash.filters.ColorMatrixFilter;
   import flash.utils.Dictionary;
   import misc.ColorMatrix;
   
   public class MakeUpColorFace
   {
      
      public static const HAIR:int = 482;
      
      public static const EYE:int = 468;
      
      public static const EYEBROWS:int = 472;
      
      public static const BLUSHER:int = 451;
      
      public static const MOUTH:int = 461;
      
      public static const BACK_HAIR:int = 402;
      
      public static const CONFIG_COLOR_TABLE:Object = {
         "482":[[4288322202,4283519313,4281150765,4280229402,4278190082],[4294967295,4294503638,4292790181,4291404413,4290282597],[4294963615,4293839201,4293039417,4291984700,4290468397],[4294886331,4293689472,4292107882,4290267484,4287052103],[4286534723,4283771930,4282915855,4281077252,4279239168]],
         "402":[[4288322202,4283519313,4281150765,4280229402,4278190082],[4294967295,4294503638,4292790181,4291404413,4290282597],[4294963615,4293839201,4293039417,4291984700,4290468397],[4294886331,4293689472,4292107882,4290267484,4287052103],[4286534723,4283771930,4282915855,4281077252,4279239168]],
         "468":[[4294941775,4291384347,4287376932,4282584335,4278190080],[4294180804,4293168124,4285083634,4282781893,4280026703],[4294967295,4292314450,4285080064,4281864704,4278190080],[4294967295,4286768858,4284600258,4282290567,4280692772],[4294967295,4285507839,4281497599,4278273486,4278263619]],
         "472":[[4283519313,4280229402,4281150765],[4294503638,4291404413,4292790181],[4293839201,4291984700,4293039417],[4293689472,4290267484,4292107882],[4283771930,4281077252,4282915855]],
         "451":[[4294941081,4294148481,4293686645],[4294928025,4294951563,4294885770],[4294954137,4294623881,4293833850],[4294959584,4294942371,4294622371],[4294961890,4294942331,4294876538]],
         "461":[[4294953680,4294926190,4294919509,4294585404,4292676912],[4294157488,4294914901,4294908220,4293460003,4291428377],[4294967295,4294932352,4294942622,4289623149,4288230195],[4294901502,4294913937,4294951102,4292761212,4288230195],[4294967295,4294915945,4294924401,4294255195,4288230213]]
      };
      
      private var _dm:IFaceItemFinder;
      
      private var _filterTable:Dictionary;
      
      private var _colorShape:Sprite;
      
      private var _type:int;
      
      private var _selected:int;
      
      protected var _colors:Dictionary;
      
      private const OFFSET_Y:int = 52;
      
      private const OFFSET_Y_1:int = 28;
      
      private const INSET_X:int = 5;
      
      private const INSET_Y:int = 7;
      
      private const SIZE:int = 23;
      
      private const MAX_COLORS:int = 5;
      
      public function MakeUpColorFace(param1:IFaceItemFinder)
      {
         super();
         this._dm = param1;
         this._filterTable = new Dictionary();
         this._colors = new Dictionary();
         this._type = -1;
         this._selected = -1;
      }
      
      public function initFaceColors(param1:Array) : void
      {
         var _loc3_:String = null;
         var _loc2_:Array = null;
         for each(_loc3_ in param1)
         {
            _loc2_ = _loc3_.split("_");
            if(_loc2_.length > 3)
            {
               if(_loc2_[1] == HAIR || _loc2_[1] == EYE || _loc2_[1] == EYEBROWS || _loc2_[1] == EYE + 1 || _loc2_[1] == EYEBROWS + 1 || _loc2_[1] == BACK_HAIR || _loc2_[1] == BLUSHER || _loc2_[1] == MOUTH)
               {
                  this._colors[_loc2_[1]] = parseInt(_loc2_[2]);
               }
            }
         }
      }
      
      public function changeColors() : void
      {
         var _loc2_:String = null;
         var _loc3_:Array = null;
         var _loc4_:DisplayObjectContainer = null;
         var _loc1_:int = 0;
         for(_loc2_ in this._colors)
         {
            _loc1_ = this._colors[_loc2_] as int;
            _loc1_ = Math.max(0,_loc1_);
            _loc3_ = this._dm.getFaceItemByType(parseInt(_loc2_));
            for each(_loc4_ in _loc3_)
            {
               this.colorizeFaceItem(_loc4_,parseInt(_loc2_),_loc1_);
            }
            if(_loc2_ == this._type.toString())
            {
               this._selected = _loc1_;
            }
         }
      }
      
      public function removeColor(param1:int) : void
      {
         if(param1 == HAIR || param1 == BACK_HAIR)
         {
            delete this._colors[HAIR];
            delete this._colors[BACK_HAIR];
         }
         else if(param1 == EYE || param1 == EYE + 1)
         {
            delete this._colors[EYE];
            delete this._colors[EYE + 1];
         }
         else if(param1 == EYEBROWS || param1 == EYEBROWS + 1)
         {
            delete this._colors[EYEBROWS];
            delete this._colors[EYEBROWS + 1];
         }
         else
         {
            delete this._colors[this._type];
         }
      }
      
      public function showColorBar(param1:DisplayObjectContainer, param2:int, param3:int, param4:Boolean) : void
      {
         if(param1 == null)
         {
            return;
         }
         param3 = Math.max(0,param3);
         if(param3 == 0 && this._colors[param2] != undefined && param4 == false)
         {
            param3 = int(this._colors[param2]);
         }
         if(param2 == BACK_HAIR)
         {
            param2 = HAIR;
         }
         if(param2 == EYE + 1)
         {
            param2 = EYE;
         }
         else if(param2 == EYEBROWS + 1)
         {
            param2 = EYEBROWS;
         }
         this._type = param2;
         this.save(param3);
      }
      
      public function hideColorBar() : void
      {
      }
      
      protected function getColorLayer(param1:DisplayObjectContainer, param2:int) : DisplayObjectContainer
      {
         if(param1 != null && param1.numChildren > 0)
         {
            param1 = param1.getChildAt(0) as DisplayObjectContainer;
         }
         if(param1 != null && param1.numChildren > 0)
         {
            param1 = param1.getChildAt(0) as DisplayObjectContainer;
         }
         if(param1 == null)
         {
            return null;
         }
         if(param2 == 451)
         {
            param1 = param1.getChildByName("blusher_mc") as DisplayObjectContainer;
         }
         else if(param1.numChildren > 0)
         {
            param1 = param1.getChildAt(0) as DisplayObjectContainer;
         }
         return param1;
      }
      
      private function buildFilters(param1:int, param2:int) : Array
      {
         var _loc4_:Array = null;
         var _loc5_:Array = null;
         var _loc6_:ColorMatrix = null;
         var _loc7_:Array = null;
         var _loc8_:int = 0;
         var _loc3_:String = param1 + "_" + param2;
         if(this._filterTable[_loc3_] == undefined)
         {
            _loc4_ = CONFIG_COLOR_TABLE[param1.toString()] as Array;
            if(_loc4_ == null)
            {
               return null;
            }
            param2--;
            if(param2 >= _loc4_.length || param2 < 0)
            {
               return null;
            }
            _loc5_ = _loc4_[param2] as Array;
            _loc6_ = new ColorMatrix();
            _loc7_ = new Array(_loc5_.length);
            _loc8_ = 0;
            while(_loc8_ < _loc5_.length)
            {
               if((_loc5_[_loc8_] & 0xFF000000) >> 24 != 255)
               {
                  _loc6_.colorize(_loc5_[_loc8_] & 0xFFFFFF,((_loc5_[_loc8_] & 0xFF000000) >> 24) / 255);
               }
               else
               {
                  _loc6_.colorize(_loc5_[_loc8_] & 0xFFFFFF,1);
               }
               _loc7_[_loc8_] = _loc6_.filter;
               _loc6_.reset();
               _loc8_++;
            }
            this._filterTable[_loc3_] = _loc7_;
            return _loc7_;
         }
         return this._filterTable[_loc3_] as Array;
      }
      
      private function colorizeFaceItem(param1:DisplayObjectContainer, param2:int, param3:int) : void
      {
         var _loc4_:Array = null;
         if(param3 >= 0)
         {
            _loc4_ = this.buildFilters(param2,param3);
            if(_loc4_ == null)
            {
               return;
            }
         }
         param1 = this.getColorLayer(param1,param2);
         if(param1 == null)
         {
            return;
         }
         var _loc5_:int = _loc4_ != null ? int(_loc4_.length) : this.MAX_COLORS;
         var _loc6_:int = 0;
         var _loc7_:int = 0;
         var _loc8_:DisplayObject = null;
         var _loc9_:Array = null;
         var _loc10_:Object = null;
         _loc6_ = 0;
         while(_loc6_ < _loc5_)
         {
            _loc8_ = param1.getChildByName("color" + (_loc6_ + 1));
            if(_loc8_ != null)
            {
               _loc9_ = _loc8_.filters;
               if(_loc9_ == null)
               {
                  _loc9_ = _loc4_ != null ? [_loc4_[_loc6_]] : null;
               }
               else
               {
                  _loc7_ = 0;
                  for each(_loc10_ in _loc9_)
                  {
                     if(_loc10_ is ColorMatrixFilter)
                     {
                        _loc9_.splice(_loc7_,1);
                        break;
                     }
                     _loc7_++;
                  }
                  if(_loc4_ != null)
                  {
                     _loc9_ = _loc9_.concat(_loc4_[_loc6_]);
                  }
               }
               _loc8_.filters = _loc9_;
            }
            _loc6_++;
         }
      }
      
      private function save(param1:int) : void
      {
         this._selected = param1;
         this._colors[this._type] = param1;
         if(this._type == HAIR || this._type == BACK_HAIR)
         {
            this._colors[HAIR] = param1;
            this._colors[BACK_HAIR] = param1;
         }
         if(this._type == EYE || this._type == EYE + 1)
         {
            this._colors[EYE + 1] = param1;
         }
         if(this._type == EYEBROWS || this._type == EYEBROWS + 1)
         {
            this._colors[EYEBROWS + 1] = param1;
         }
      }
      
      public function get colors() : Dictionary
      {
         return this._colors;
      }
   }
}

